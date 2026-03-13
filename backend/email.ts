import nodemailer from 'nodemailer'

// Email configuration
// For development, using Ethereal (test email service)
// For production, configure with real SMTP credentials
const createTransporter = async () => {
  // If production credentials are provided, use them
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    })
  }

  // For development, create a test account
  const testAccount = await nodemailer.createTestAccount()
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  })
}

export async function sendApprovalEmail(
  toEmail: string,
  firstName: string,
  role: string
) {
  try {
    const transporter = await createTransporter()

    const roleDisplay = role === 'community_admin' ? 'Community Admin' : 'Sponsor'

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Linkara" <noreply@linkara.com>',
      to: toEmail,
      subject: 'Your Linkara Account Has Been Approved! 🎉',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { display: inline-block; padding: 12px 30px; background: #10b981; color: white; text-decoration: none; border-radius: 5px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Welcome to Linkara!</h1>
            </div>
            <div class="content">
              <p>Hi ${firstName || 'there'},</p>
              
              <p>Great news! Your application to join Linkara as a <strong>${roleDisplay}</strong> has been approved by our admin team.</p>
              
              <p>You now have full access to all the features available to ${roleDisplay} accounts. You can log in and start exploring right away!</p>
              
              <p style="text-align: center;">
                <a href="${process.env.APP_URL || 'http://localhost:5000'}" class="button">Sign In to Your Account</a>
              </p>
              
              <p>If you have any questions or need assistance, feel free to reach out to our support team.</p>
              
              <p>Best regards,<br>The Linkara Team</p>
            </div>
            <div class="footer">
              <p>This email was sent by Linkara. Please do not reply to this email.</p>
            </div>
          </div>
        </body>
        </html>
      `
    }

    const info = await transporter.sendMail(mailOptions)
    
    // Log preview URL for development (Ethereal)
    if (process.env.NODE_ENV === 'development' && !process.env.SMTP_HOST) {
      console.log('📧 Email sent! Preview URL: ' + nodemailer.getTestMessageUrl(info))
    }

    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('Error sending email:', error)
    return { success: false, error }
  }
}

export async function sendRejectionEmail(
  toEmail: string,
  firstName: string,
  role: string
) {
  try {
    const transporter = await createTransporter()

    const roleDisplay = role === 'community_admin' ? 'Community Admin' : 'Sponsor'

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Linkara" <noreply@linkara.com>',
      to: toEmail,
      subject: 'Update on Your Linkara Application',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #f44336; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Application Update</h1>
            </div>
            <div class="content">
              <p>Hi ${firstName || 'there'},</p>
              
              <p>Thank you for your interest in joining Linkara as a <strong>${roleDisplay}</strong>.</p>
              
              <p>After careful review, we regret to inform you that your application has not been approved at this time.</p>
              
              <p>If you believe this was a mistake or would like to discuss this decision, please contact our support team.</p>
              
              <p>Best regards,<br>The Linkara Team</p>
            </div>
            <div class="footer">
              <p>This email was sent by Linkara. Please do not reply to this email.</p>
            </div>
          </div>
        </body>
        </html>
      `
    }

    const info = await transporter.sendMail(mailOptions)
    
    // Log preview URL for development (Ethereal)
    if (process.env.NODE_ENV === 'development' && !process.env.SMTP_HOST) {
      console.log('📧 Email sent! Preview URL: ' + nodemailer.getTestMessageUrl(info))
    }

    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('Error sending rejection email:', error)
    return { success: false, error }
  }
}

export async function sendSuspensionEmail(
  toEmail: string,
  firstName: string,
  role: string
) {
  try {
    const transporter = await createTransporter()

    const roleDisplay = role === 'community_admin' ? 'Community Admin' : 'Sponsor'

    const mailOptions = {
      from: process.env.EMAIL_FROM || '"Linkara" <noreply@linkara.com>',
      to: toEmail,
      subject: 'Your Linkara Account Has Been Suspended',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: #dc2626; color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 14px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>Account Suspended</h1>
            </div>
            <div class="content">
              <p>Hi ${firstName || 'there'},</p>
              
              <p>We are writing to inform you that your <strong>${roleDisplay}</strong> account on Linkara has been suspended by an administrator.</p>
              
              <p>Your account and associated data have been removed from the platform. If you believe this was done in error, please contact our support team for further assistance.</p>
              
              <p>Best regards,<br>The Linkara Team</p>
            </div>
            <div class="footer">
              <p>This email was sent by Linkara. Please do not reply to this email.</p>
            </div>
          </div>
        </body>
        </html>
      `
    }

    const info = await transporter.sendMail(mailOptions)
    
    if (process.env.NODE_ENV === 'development' && !process.env.SMTP_HOST) {
      console.log('📧 Suspension email sent! Preview URL: ' + nodemailer.getTestMessageUrl(info))
    }

    return { success: true, messageId: info.messageId }
  } catch (error) {
    console.error('Error sending suspension email:', error)
    return { success: false, error }
  }
}
