import nodemailer from 'nodemailer';

const sendEmail = async ({ email, subject, html }) => {
  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.ethereal.email',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    // Provide default fallback credentials if ethereal mail config is missing but wanted
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.warn("SMTP credentials not provided in .env, attempting email delivery using Ethereal fallback.");
      // We will create an ephemeral test account if env is missing
      const testAccount = await nodemailer.createTestAccount();
      transporter.set('auth', {
        user: testAccount.user,
        pass: testAccount.pass,
      });
      transporter.set('host', testAccount.smtp.host);
      transporter.set('port', testAccount.smtp.port);
      transporter.set('secure', testAccount.smtp.secure);
    }

    const mailOptions = {
      from: `"ShopNest" <${process.env.SMTP_USER || 'noreply@shopnest.com'}>`,
      to: email,
      subject: subject,
      html: html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully: ${info.messageId}`);
    if (!process.env.SMTP_USER || !process.env.SMTP_PASS) {
      console.log(`Ethereal Email Preview URL: ${nodemailer.getTestMessageUrl(info)}`);
    }
    return info;
  } catch (error) {
    console.error(`Error sending email: ${error.message}`);
    throw new Error('Email sending failed');
  }
};

export default sendEmail;
