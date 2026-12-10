interface BaseLayoutOptions {
  preheader: string;
  heading: string;
  bodyHtml: string;
  ctaText?: string;
  ctaUrl?: string;
}

function renderBaseLayout({
  preheader,
  heading,
  bodyHtml,
  ctaText,
  ctaUrl,
}: BaseLayoutOptions): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f4f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#18181b;">
  <!-- Hidden preheader text -->
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background-color:#ffffff;border-radius:8px;border:1px solid #e4e4e7;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="padding:24px 32px;background-color:#18181b;color:#ffffff;font-size:18px;font-weight:700;letter-spacing:-0.2px;">
              LinkShortener
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#18181b;">${heading}</h1>
              <div style="font-size:15px;line-height:1.6;color:#3f3f46;">
                ${bodyHtml}
              </div>

              ${
                ctaText && ctaUrl
                  ? `<div style="margin-top:24px;">
                      <a href="${ctaUrl}" target="_blank" style="display:inline-block;padding:12px 20px;background-color:#18181b;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;border-radius:6px;">
                        ${ctaText}
                      </a>
                    </div>`
                  : ""
              }
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:18px 32px;background-color:#fafafa;border-top:1px solid #e4e4e7;font-size:12px;line-height:1.5;color:#71717a;">
              You received this email because of activity on your account. If you didn’t expect this, please review your account security.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}


// 1. User Verified
export function userVerifiedTemplate(){
  const greeting = "Hi there,";
  return renderBaseLayout({
    preheader: "Your email address has been verified.",
    heading: "Your account is verified",
    bodyHtml: `
      <p style="margin:0 0 12px;">${greeting}</p>
      <p style="margin:0;">Your email address has been successfully verified. You can now create, manage, and track your shortened links.</p>
    `,
    ctaText: "Go to Dashboard",
  
  });
}

// 2. URL Created
export function urlCreatedTemplate(
  shortUrl: string,
  originalUrl: string,
  createdAt: string,
){
  return renderBaseLayout({
    preheader: `New short link created: ${shortUrl}`,
    heading: "Short link created",
    bodyHtml: `
      <p style="margin:0 0 16px;">Your new short link is live and ready to share:</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;border-radius:6px;padding:14px;font-size:14px;">
        <tr>
          <td style="padding-bottom:8px;">
            <strong>Short URL:</strong><br />
            <a href="${shortUrl}" style="color:#2563eb;word-break:break-all;">${shortUrl}</a>
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:8px;">
            <strong>Destination:</strong><br />
            <span style="color:#52525b;word-break:break-all;">${originalUrl}</span>
          </td>
        </tr>
        <tr>
          <td>
            <strong>Created:</strong> <span style="color:#52525b;">${createdAt}</span>
          </td>
        </tr>
      </table>
    `,
    ctaText: "Open Short Link",
    ctaUrl: shortUrl,
  });
}

// 3. URL Clicked
export function urlClickedTemplate(params: {
  shortUrl: string;
  originalUrl: string;
  clickedAt: string;
  totalClicks: number;
  referrer?: string;
  userAgent?: string;
}): string {
  return renderBaseLayout({
    preheader: `Your link ${params.shortUrl} was just clicked.`,
    heading: "Your short link was clicked",
    bodyHtml: `
      <p style="margin:0 0 16px;">Someone just visited your shortened link.</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;border-radius:6px;padding:14px;font-size:14px;">
        <tr>
          <td style="padding-bottom:8px;">
            <strong>Short URL:</strong> <a href="${params.shortUrl}" style="color:#2563eb;">${params.shortUrl}</a>
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:8px;">
            <strong>Destination:</strong> <span style="color:#52525b;word-break:break-all;">${params.originalUrl}</span>
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:8px;">
            <strong>Total Clicks:</strong> ${params.totalClicks}
          </td>
        </tr>
        <tr>
          <td style="padding-bottom:8px;">
            <strong>Time:</strong> ${params.clickedAt}
          </td>
        </tr>
        ${
          params.referrer
            ? `<tr><td style="padding-bottom:8px;"><strong>Referrer:</strong> ${params.referrer}</td></tr>`
            : ""
        }
        ${
          params.userAgent
            ? `<tr><td><strong>Device / Agent:</strong> <span style="color:#52525b;">${params.userAgent}</span></td></tr>`
            : ""
        }
      </table>
    `,
  });
}

// 4. URL Updated
export function urlUpdatedTemplate(params: {
  shortUrl: string;
  oldUrl?: string;
  newUrl: string;
  updatedAt: string;
}): string {
  return renderBaseLayout({
    preheader: `Your link ${params.shortUrl} has been updated.`,
    heading: "Short link updated",
    bodyHtml: `
      <p style="margin:0 0 16px;">The destination for your short link has been updated:</p>
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f4f4f5;border-radius:6px;padding:14px;font-size:14px;">
        <tr>
          <td style="padding-bottom:8px;">
            <strong>Short URL:</strong> <a href="${params.shortUrl}" style="color:#2563eb;">${params.shortUrl}</a>
          </td>
        </tr>
        ${
          params.oldUrl
            ? `<tr><td style="padding-bottom:8px;"><strong>Previous Destination:</strong><br /><span style="color:#71717a;text-decoration:line-through;word-break:break-all;">${params.oldUrl}</span></td></tr>`
            : ""
        }
        <tr>
          <td style="padding-bottom:8px;">
            <strong>New Destination:</strong><br />
            <span style="color:#18181b;word-break:break-all;">${params.newUrl}</span>
          </td>
        </tr>
        <tr>
          <td>
            <strong>Updated:</strong> <span style="color:#52525b;">${params.updatedAt}</span>
          </td>
        </tr>
      </table>
    `,
    ctaText: "Test Updated Link",
    ctaUrl: params.shortUrl,
  });
}


// 0. User Created (Verification Code)
export function userVerificationCodeTemplate( verificationCode: string) {
  const greeting =  "Hi there,";
  const expiryText = `This code will expire in 20 minutes.`

  return renderBaseLayout({
    preheader: `Your verification code is ${verificationCode}`,
    heading: "Verify your email address",
    bodyHtml: `
      <p style="margin:0 0 12px;">${greeting}</p>
      <p style="margin:0 0 16px;">Thanks for signing up. Use the verification code below to confirm your email address:</p>
      <div style="margin:20px 0;padding:16px;background-color:#f4f4f5;border:1px dashed #d4d4d8;border-radius:6px;text-align:center;">
        <span style="font-size:28px;font-weight:700;letter-spacing:6px;font-family:monospace;color:#18181b;">
          ${verificationCode}
        </span>
      </div>
      <p style="margin:0;font-size:13px;color:#71717a;">${expiryText}</p>
    `
    
  });
}