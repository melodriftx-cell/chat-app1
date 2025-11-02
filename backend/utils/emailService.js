import nodemailer from "nodemailer";

async function createTransporter() {
  if (process.env.SMTP_HOST && process.env.SMTP_USER) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  } else {
    // Ethereal dev account (for testing emails)
    const testAccount = await nodemailer.createTestAccount();
    return nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });
  }
}

export const sendResetEmail = async (toEmail, username, resetLink) => {
  const transporter = await createTransporter();
  const info = await transporter.sendMail({
    from: `"Chat App" <no-reply@example.com>`,
    to: toEmail,
    subject: "Password reset link",
    text: `Hi ${username}, reset your password using this link: ${resetLink}`,
    html: `<p>Hi ${username},</p><p>Click <a href="${resetLink}">here</a> to reset your password.</p>`,
  });

  const preview = nodemailer.getTestMessageUrl(info);
  if (preview) console.log("Ethereal preview:", preview);
  return { info, preview };
};
