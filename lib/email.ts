import nodemailer from "nodemailer"

// Create transporter for Gmail
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
})

export async function sendOTPEmail(email: string, otp: string, firstName: string): Promise<boolean> {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || "VotingHub <noreply@votinghub.com>",
      to: email,
      subject: "Your VotingHub Verification Code",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #1f2937; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0;">VotingHub</h1>
            <p style="margin: 5px 0 0 0;">Secure Elections Platform</p>
          </div>
          
          <div style="background-color: #f3f4f6; padding: 40px 20px; border-radius: 0 0 8px 8px;">
            <p style="font-size: 16px; color: #1f2937;">Hello ${firstName},</p>
            
            <p style="font-size: 14px; color: #4b5563; line-height: 1.6;">
              Thank you for registering with VotingHub. To complete your registration and verify your email address, please use the verification code below:
            </p>
            
            <div style="background-color: white; border: 2px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 30px 0; text-align: center;">
              <p style="font-size: 12px; color: #6b7280; margin: 0 0 10px 0; text-transform: uppercase;">Verification Code</p>
              <p style="font-size: 36px; font-weight: bold; color: #2563eb; margin: 0; letter-spacing: 5px;">${otp}</p>
            </div>
            
            <p style="font-size: 14px; color: #4b5563; line-height: 1.6;">
              This code will expire in <strong>10 minutes</strong>. If you did not request this code, please ignore this email.
            </p>
            
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #6b7280;">
              🔒 VotingHub Security<br>
              This is a secure, automated message. Please do not reply to this email.
            </p>
            
            <p style="font-size: 11px; color: #9ca3af; margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
              © 2026 VotingHub. Trusted by organizations worldwide.
            </p>
          </div>
        </div>
      `,
    }

    await transporter.sendMail(mailOptions)
    console.log(`OTP email sent to ${email}`)
    return true
  } catch (error) {
    console.error("Failed to send OTP email:", error)
    return false
  }
}

export async function sendWelcomeEmail(email: string, firstName: string, voterId: string): Promise<boolean> {
  try {
    const mailOptions = {
      from: process.env.EMAIL_FROM || "VotingHub <noreply@votinghub.com>",
      to: email,
      subject: "Welcome to VotingHub!",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <div style="background-color: #1f2937; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0;">
            <h1 style="margin: 0;">VotingHub</h1>
            <p style="margin: 5px 0 0 0;">Secure Elections Platform</p>
          </div>
          
          <div style="background-color: #f3f4f6; padding: 40px 20px; border-radius: 0 0 8px 8px;">
            <p style="font-size: 16px; color: #1f2937;">Welcome, ${firstName}!</p>
            
            <p style="font-size: 14px; color: #4b5563; line-height: 1.6;">
              Your email has been verified successfully. Your account is now active and ready to use.
            </p>
            
            <div style="background-color: white; border: 2px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 30px 0;">
              <p style="font-size: 12px; color: #6b7280; margin: 0 0 10px 0; text-transform: uppercase;">Your Voter ID</p>
              <p style="font-size: 24px; font-weight: bold; color: #2563eb; margin: 0; letter-spacing: 2px;">${voterId}</p>
            </div>
            
            <p style="font-size: 14px; color: #4b5563; line-height: 1.6;">
              You can now log in to your account and participate in secure elections. Keep your Voter ID safe for future reference.
            </p>
            
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
            
            <p style="font-size: 12px; color: #6b7280;">
              🔒 VotingHub Security<br>
              This is an automated message. Please do not reply to this email.
            </p>
          </div>
        </div>
      `,
    }

    await transporter.sendMail(mailOptions)
    console.log(`Welcome email sent to ${email}`)
    return true
  } catch (error) {
    console.error("Failed to send welcome email:", error)
    return false
  }
}
