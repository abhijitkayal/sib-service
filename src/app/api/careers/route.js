import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export const config = {
    api: {
        bodyParser: false,
    },
    runtime: "nodejs",
};

// File size limit: 5MB (adjust based on cPanel limits)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

// Allowed file types
const ALLOWED_FILE_TYPES = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/png'
];

export async function POST(req) {
    try {
        const formData = await req.formData();

        // Get form fields
        const job = formData.get("job");
        const name = formData.get("name");
        const phone = formData.get("phone");
        const email = formData.get("email");
        const address = formData.get("address");
        const gender = formData.get("gender");
        const qualification = formData.get("qualification");
        const cvFile = formData.get("cv");

        // Validate required fields
        if (!job || !name || !email || !phone) {
            return NextResponse.json(
                { success: false, error: "Missing required fields" },
                { status: 400 }
            );
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return NextResponse.json(
                { success: false, error: "Invalid email format" },
                { status: 400 }
            );
        }

        // Validate CV file
        if (!cvFile || typeof cvFile === "string") {
            return NextResponse.json(
                { success: false, error: "Please upload a CV file" },
                { status: 400 }
            );
        }

        // Check file size
        if (cvFile.size > MAX_FILE_SIZE) {
            return NextResponse.json(
                { success: false, error: "File size must be less than 5MB" },
                { status: 400 }
            );
        }

        // Check file type
        if (!ALLOWED_FILE_TYPES.includes(cvFile.type)) {
            return NextResponse.json(
                { success: false, error: "Invalid file type. Please upload PDF, DOC, DOCX, JPG, or PNG" },
                { status: 400 }
            );
        }

        // Check environment variables
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.EMAIL_HOST) {
            console.error("Missing email configuration");
            return NextResponse.json(
                { success: false, error: "Email service not configured" },
                { status: 500 }
            );
        }

        // Convert file to buffer
        const arrayBuffer = await cvFile.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);

        // Create transporter with timeout settings for cPanel
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: parseInt(process.env.EMAIL_PORT || "465"),
            secure: true,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
            connectionTimeout: 15000, // 15 seconds for file uploads
            greetingTimeout: 15000,
            socketTimeout: 15000,
        });

        // Verify transporter configuration
        await transporter.verify();

        // Send email with timeout
        await Promise.race([
            transporter.sendMail({
                from: process.env.EMAIL_USER,
                to: process.env.CAREER_EMAIL_TO || process.env.EMAIL_USER,
                replyTo: email,
                subject: `New Career Application - ${job} from ${name}`,
                html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #1e3a8a;">New Career Application Received</h2>
                    <table style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd; width: 150px;"><strong>Position:</strong></td>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${job}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Name:</strong></td>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${name}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Email:</strong></td>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${email}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Phone:</strong></td>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${phone}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Address:</strong></td>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${address || 'Not provided'}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Gender:</strong></td>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${gender || 'Not provided'}</td>
                        </tr>
                        <tr>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Qualification:</strong></td>
                            <td style="padding: 8px; border-bottom: 1px solid #ddd;">${qualification || 'Not provided'}</td>
                        </tr>
                    </table>
                    <p style="margin-top: 20px; color: #666;"><em>CV attached: ${cvFile.name} (${(cvFile.size / 1024).toFixed(2)} KB)</em></p>
                </div>
                `,
                attachments: [
                    {
                        filename: cvFile.name,
                        content: buffer,
                    },
                ],
            }),
            new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Email send timeout')), 20000)
            )
        ]);

        return NextResponse.json({ 
            success: true, 
            message: "Application submitted successfully" 
        });
    } catch (error) {
        console.error("Career form error:", error);
        
        // Provide more specific error messages
        let errorMessage = "Failed to submit application. Please try again.";
        
        if (error.code === 'EAUTH') {
            errorMessage = "Email authentication failed. Please contact support.";
        } else if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
            errorMessage = "Connection timeout. Please try again.";
        } else if (error.message.includes('timeout')) {
            errorMessage = "Request timeout. Please try again.";
        } else if (error.message.includes('size')) {
            errorMessage = "File too large. Please upload a smaller file.";
        }
        
        return NextResponse.json(
            { success: false, error: errorMessage },
            { status: 500 }
        );
    }
}
