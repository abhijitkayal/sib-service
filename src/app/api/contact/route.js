import nodemailer from "nodemailer";

export async function POST(req) {
    try {
        // Parse request body
        const { firstName, lastName, email, phone, message } = await req.json();

        // Validate required fields
        if (!firstName || !lastName || !email || !message) {
            return new Response(
                JSON.stringify({ error: "Missing required fields" }), 
                { status: 400 }
            );
        }

        // Validate email format
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return new Response(
                JSON.stringify({ error: "Invalid email format" }), 
                { status: 400 }
            );
        }

        // Check environment variables
        if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS || !process.env.EMAIL_HOST) {
            console.error("Missing email configuration");
            return new Response(
                JSON.stringify({ error: "Email service not configured" }), 
                { status: 500 }
            );
        }

        // Create transporter with timeout settings for cPanel
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: parseInt(process.env.EMAIL_PORT || "465"),
            secure: true,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
            connectionTimeout: 10000, // 10 seconds
            greetingTimeout: 10000,
            socketTimeout: 10000,
        });

        // Verify transporter configuration
        await transporter.verify();

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: process.env.CONTACT_EMAIL_TO || process.env.EMAIL_USER,
            replyTo: email,
            subject: `HRP Website Contact Form - From ${firstName} ${lastName}`,
            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #1e3a8a;">New Inquiry Received</h2>
            <table style="width: 100%; border-collapse: collapse;">
                <tr>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Name:</strong></td>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd;">${firstName} ${lastName}</td>
                </tr>
                <tr>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Email:</strong></td>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd;">${email}</td>
                </tr>
                <tr>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd;"><strong>Phone:</strong></td>
                    <td style="padding: 8px; border-bottom: 1px solid #ddd;">${phone || 'Not provided'}</td>
                </tr>
                <tr>
                    <td style="padding: 8px; vertical-align: top;"><strong>Message:</strong></td>
                    <td style="padding: 8px;">${message.replace(/\n/g, '<br>')}</td>
                </tr>
            </table>
        </div>
      `,
        };

        // Send email with timeout
        await Promise.race([
            transporter.sendMail(mailOptions),
            new Promise((_, reject) => 
                setTimeout(() => reject(new Error('Email send timeout')), 15000)
            )
        ]);

        return new Response(
            JSON.stringify({ success: true, message: "Message sent successfully" }), 
            { status: 200 }
        );
    } catch (error) {
        console.error("Contact Form Error:", error);
        
        // Provide more specific error messages
        let errorMessage = "Failed to send message. Please try again.";
        
        if (error.code === 'EAUTH') {
            errorMessage = "Email authentication failed. Please contact support.";
        } else if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
            errorMessage = "Connection timeout. Please try again.";
        } else if (error.message.includes('timeout')) {
            errorMessage = "Request timeout. Please try again.";
        }
        
        return new Response(
            JSON.stringify({ success: false, error: errorMessage }),
            { status: 500 }
        );
    }
}
