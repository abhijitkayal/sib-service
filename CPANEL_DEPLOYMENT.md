# cPanel Deployment Guide

## Optimizations Made for cPanel Hosting

### ✅ API Routes Optimized

Both `/api/contact` and `/api/careers` routes have been optimized with:

1. **Connection Timeouts** - Prevents hanging requests on slow cPanel servers
2. **File Size Validation** - Max 5MB for CV uploads (adjustable)
3. **File Type Validation** - Only allows PDF, DOC, DOCX, JPG, PNG files
4. **Email Validation** - Validates email format before processing
5. **Better Error Handling** - Specific error messages for different failure scenarios
6. **SMTP Verification** - Verifies email configuration before sending
7. **Request Timeouts** - 15-20 second timeout to prevent hanging requests

### 📧 Required Environment Variables

Create `.env.local` file with these variables:

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=465
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
CONTACT_EMAIL_TO=recipient@example.com
CAREER_EMAIL_TO=hr@example.com
```

### 🚀 Deployment Steps

#### 1. Build the Application

```bash
npm run build
```

#### 2. cPanel Setup

1. **Upload Files**
   - Upload the entire project to cPanel via File Manager or FTP
   - Recommended location: `/home/username/yourapp`

2. **Install Dependencies**
   - Open Terminal in cPanel
   - Navigate to your app directory
   - Run: `npm install --production`

3. **Set Environment Variables**
   - Go to cPanel → Setup Node.js App
   - Add all environment variables from `.env.local`
   - OR create `.env.production` file (do NOT commit to git)

4. **Setup Node.js Application**
   - In cPanel → Setup Node.js App
   - Set Application root: `yourapp`
   - Set Application URL: `yourdomain.com`
   - Set Application startup file: `server.js` or use built-in Next.js server
   - Node.js version: 18.x or higher

5. **Configure Web Server**
   - Add `.htaccess` in public_html:

```apache
RewriteEngine On
RewriteRule ^$ http://127.0.0.1:3000/ [P,L]
RewriteCond %{REQUEST_FILENAME} !-f
RewriteCond %{REQUEST_FILENAME} !-d
RewriteRule ^(.*)$ http://127.0.0.1:3000/$1 [P,L]
```

#### 3. Start the Application

```bash
npm start
```

Or create a custom `server.js` if needed:

```javascript
const { createServer } = require('http')
const { parse } = require('url')
const next = require('next')

const dev = process.env.NODE_ENV !== 'production'
const hostname = 'localhost'
const port = process.env.PORT || 3000

const app = next({ dev, hostname, port })
const handle = app.getRequestHandler()

app.prepare().then(() => {
  createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true)
      await handle(req, res, parsedUrl)
    } catch (err) {
      console.error('Error occurred handling', req.url, err)
      res.statusCode = 500
      res.end('internal server error')
    }
  }).listen(port, (err) => {
    if (err) throw err
    console.log(`> Ready on http://${hostname}:${port}`)
  })
})
```

### 🔧 Gmail App Password Setup

1. Go to Google Account → Security
2. Enable 2-Factor Authentication
3. Go to **App Passwords** (search for it)
4. Generate new app password for "Mail"
5. Copy the 16-character password
6. Use this in `EMAIL_PASS` environment variable

### ⚠️ Common cPanel Issues & Solutions

#### Issue: "Email send timeout"
**Solution:** 
- Check if cPanel firewall allows SMTP connections
- Try using port 587 instead of 465
- Contact hosting provider to enable SMTP

#### Issue: "File upload fails"
**Solution:**
- Check cPanel PHP/Node.js upload limits
- Modify `MAX_FILE_SIZE` in `/api/careers/route.js` to match cPanel limits
- Update PHP settings: `upload_max_filesize` and `post_max_size`

#### Issue: "Request timeout"
**Solution:**
- Increase timeout values in route files
- Check cPanel Node.js process limits
- Optimize email sending (remove large attachments if needed)

#### Issue: "EAUTH - Authentication failed"
**Solution:**
- Verify EMAIL_USER and EMAIL_PASS are correct
- Ensure Gmail App Password is used (not regular password)
- Check if Gmail account has less secure app access enabled

### 📊 File Size Limits

Current limits in `/api/careers/route.js`:
- **Max CV Size:** 5MB
- **Allowed Types:** PDF, DOC, DOCX, JPG, PNG

To adjust, modify these lines:

```javascript
const MAX_FILE_SIZE = 5 * 1024 * 1024; // Change 5 to your limit in MB
```

### 🔒 Security Recommendations

1. **Never commit `.env.local` or `.env.production`** to Git
2. Add to `.gitignore`:
   ```
   .env.local
   .env.production
   .env*.local
   ```
3. Use strong App Passwords
4. Regularly rotate email credentials
5. Monitor email sending logs in cPanel

### 📝 Testing

After deployment, test both forms:

1. **Contact Form** (`/contact`)
   - Fill all required fields
   - Submit and check for success message
   - Verify email received at CONTACT_EMAIL_TO

2. **Career Form** (`/careers`)
   - Fill all required fields
   - Upload a test CV (< 5MB)
   - Submit and check for success message
   - Verify email with attachment received at CAREER_EMAIL_TO

### 🐛 Debug Mode

To enable detailed logging, add to routes:

```javascript
console.log('Environment check:', {
  host: process.env.EMAIL_HOST ? '✓' : '✗',
  user: process.env.EMAIL_USER ? '✓' : '✗',
  pass: process.env.EMAIL_PASS ? '✓' : '✗',
});
```

### 📞 Support

If issues persist:
1. Check cPanel error logs: `/home/username/logs/`
2. Check Node.js app logs in cPanel
3. Enable debug mode in Next.js
4. Contact hosting provider for SMTP/firewall support
