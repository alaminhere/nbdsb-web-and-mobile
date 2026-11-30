import nodemailer from 'nodemailer';

const transport = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 465,
  secure: true,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface SendVerificationEmailParams {
  email: string;
  otp: string;
}

export const sendVerificationEmail = async ({
  email,
  otp,
}: SendVerificationEmailParams): Promise<void> => {
  await transport.sendMail({
    from: `"NBDSB" <${process.env.SMTP_USER}>`,
    to: email,
    subject: 'Verify Your NBDSB Account',
    text: `Your NBDSB verification code is: ${otp}. This code will expire in 10 minutes.`,
    html: `
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
    Your Nobojagoron verification code is ${otp}. It expires in 10 minutes.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#090D14" style="background-color:#090D14;">
    <tr>
      <td align="center" style="padding:40px 16px;">

        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#141C29"
          style="max-width:520px;background-color:#141C29;border:1px solid #273244;border-top:4px solid #DC2626;border-radius:16px;">
          <tr>
            <td align="center" style="padding:36px 32px 32px;font-family:'Plus Jakarta Sans','Hind Siliguri',-apple-system,'Segoe UI',Helvetica,Arial,sans-serif;">

              <!-- Brand -->
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center">
                <tr>
                  <td align="center" valign="middle" width="44" height="44" bgcolor="#DC2626"
                    style="background-color:#DC2626;border-radius:12px;color:#FFFFFF;font-size:22px;font-weight:800;line-height:44px;">
                    N
                  </td>
                  <td style="padding-left:12px;color:#F8FAFC;font-size:24px;font-weight:800;letter-spacing:-0.3px;">
                    Nobojagoron
                  </td>
                </tr>
              </table>
              <p style="margin:12px 0 0;color:#94A3B8;font-size:13px;">Connecting Donors, Saving Lives.</p>

              <!-- Heading -->
              <h1 style="margin:32px 0 12px;color:#F8FAFC;font-size:24px;line-height:1.25;font-weight:800;">
                Verify your email address
              </h1>
              <p style="margin:0;color:#94A3B8;font-size:15px;line-height:1.6;">
                Thank you for joining Nobojagoron. Use the verification code below to verify your email address.
              </p>

              <!-- Code -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0;">
                <tr>
                  <td align="center" bgcolor="#0E1420"
                    style="background-color:#0E1420;border:1px solid #273244;border-radius:12px;padding:20px 12px;">
                    <span style="font-size:34px;font-weight:800;letter-spacing:10px;color:#F87171;font-family:'Plus Jakarta Sans',Consolas,'Courier New',monospace;">
                      ${otp}
                    </span>
                  </td>
                </tr>
              </table>

              <p style="margin:0;color:#94A3B8;font-size:14px;line-height:1.6;">
                This verification code will expire in <strong style="color:#F8FAFC;">10 minutes</strong>.
                If you didn't request this code, you can safely ignore this email.
              </p>

              <hr style="border:none;border-top:1px solid #273244;margin:32px 0 20px;" />

              <p style="margin:0 0 6px;color:#94A3B8;font-size:12px;">
                © ${new Date().getFullYear()} Nobojagoron. All rights reserved.
              </p>
              <p style="margin:0;color:#94A3B8;font-size:11px;">
                Connecting Donors, Saving Lives.
              </p>

            </td>
          </tr>
        </table>

      </td>
    </tr>
  </table>
`,
  });
};
