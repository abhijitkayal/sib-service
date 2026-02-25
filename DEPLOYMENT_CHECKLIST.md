# ✅ Deployment Checklist for cPanel

## Pre-Deployment
- [ ] Run `npm run build` locally to ensure no build errors
- [ ] Test contact form locally
- [ ] Test career form locally with CV upload
- [ ] Verify all environment variables are set in `.env.local`
- [ ] Check `.gitignore` includes `.env*` files

## Environment Setup
- [ ] Copy `.env.example` to `.env.production` on server
- [ ] Update all values in `.env.production`:
  - [ ] EMAIL_HOST
  - [ ] EMAIL_USER  
  - [ ] EMAIL_PASS (use App Password for Gmail)
  - [ ] CONTACT_EMAIL_TO
  - [ ] CAREER_EMAIL_TO
- [ ] Test email credentials with a simple test

## cPanel Configuration
- [ ] Upload project files to cPanel (via FTP/File Manager)
- [ ] Install Node.js version 18.x or higher
- [ ] Run `npm install --production` in terminal
- [ ] Setup Node.js App in cPanel:
  - [ ] Set Application root
  - [ ] Set Application URL
  - [ ] Set startup file (server.js or default)
  - [ ] Add environment variables
- [ ] Copy `.htaccess.example` to `public_html/.htaccess`
- [ ] Update port in `.htaccess` if needed

## Testing
- [ ] Start the application
- [ ] Access website URL
- [ ] Test Contact Form:
  - [ ] Fill all fields
  - [ ] Submit form
  - [ ] Check for success message
  - [ ] Verify email received
- [ ] Test Career Form:
  - [ ] Fill all fields
  - [ ] Upload CV (PDF < 5MB)
  - [ ] Submit form
  - [ ] Check for success message
  - [ ] Verify email with attachment received
- [ ] Test error scenarios:
  - [ ] Invalid email format
  - [ ] Missing required fields
  - [ ] File too large (> 5MB)
  - [ ] Invalid file type

## Troubleshooting
- [ ] Check cPanel error logs if forms fail
- [ ] Verify SMTP port not blocked by firewall
- [ ] Test with port 587 if 465 doesn't work
- [ ] Enable debug logs in API routes
- [ ] Check Node.js app status in cPanel

## Security
- [ ] Ensure `.env.production` has correct permissions (600)
- [ ] Verify HTTPS is enabled
- [ ] Test security headers
- [ ] Change default email passwords
- [ ] Setup email sending limits

## Performance
- [ ] Enable compression in cPanel
- [ ] Setup browser caching
- [ ] Monitor email sending rate
- [ ] Check file upload limits

## Post-Deployment
- [ ] Monitor error logs for 24 hours
- [ ] Test forms from different devices
- [ ] Setup email notifications for errors
- [ ] Document any hosting-specific configurations
- [ ] Create backup of working configuration

## Rollback Plan
- [ ] Keep backup of previous working version
- [ ] Document rollback steps
- [ ] Keep list of configuration changes

---

## Quick Commands

```bash
# Install dependencies
npm install --production

# Build application
npm run build

# Start application
npm start

# Check logs
tail -f logs/error.log

# Test SMTP connection
node -e "require('nodemailer').createTransport({host:'smtp.gmail.com',port:465,secure:true,auth:{user:'EMAIL',pass:'PASS'}}).verify().then(console.log).catch(console.error)"
```

## Common Error Solutions

### Error: EAUTH
→ Check EMAIL_USER and EMAIL_PASS
→ Use Gmail App Password, not regular password

### Error: ETIMEDOUT
→ Check if port 465 is blocked
→ Try port 587 with `secure: false`

### Error: File upload fails
→ Check max file size in next.config.mjs
→ Increase `sizeLimit` if needed

### Error: 500 on form submit
→ Check environment variables are loaded
→ View detailed error in cPanel logs
→ Enable console.error debug output
