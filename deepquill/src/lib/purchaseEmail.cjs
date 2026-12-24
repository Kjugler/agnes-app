// deepquill/src/lib/purchaseEmail.cjs
// Email template for purchase confirmation/receipt

/**
 * Build purchase confirmation email
 * 
 * @param {Object} params
 * @param {string} params.email - Customer email
 * @param {string} params.sessionId - Stripe checkout session ID
 * @param {string} params.product - Product purchased (paperback, ebook, audio_preorder)
 * @param {number} params.amountTotal - Total amount in cents
 * @param {string} params.currency - Currency code (e.g., 'usd')
 * @param {string} params.downloadUrl - Download URL for eBook (optional)
 * @param {Object|number} params.pointsAwarded - Points award result {awarded: number, reason: string} OR number (for backward compat)
 * @param {number} params.totalPoints - Total points the user has (optional)
 * @param {string} [params.claimAccountLink] - Signed claim URL when a User exists for this purchase
 * @returns {Object} { subject, text, html }
 */
function buildPurchaseConfirmationEmail({
  email,
  sessionId,
  product,
  amountTotal,
  currency = 'usd',
  downloadUrl,
  pointsAwarded = 500,
  totalPoints,
  claimAccountLink,
  audiobookEbookIncluded = false,
}) {
  // Handle both new format (object) and old format (number) for backward compatibility
  const awardResult = typeof pointsAwarded === 'object' && pointsAwarded !== null 
    ? pointsAwarded 
    : { awarded: pointsAwarded || 0, reason: 'awarded' };
  const pointsEarned = awardResult.awarded;
  const amount = (amountTotal / 100).toFixed(2);
  const productName = {
    paperback: 'Paperback',
    ebook: 'eBook',
    audio_preorder: 'The Agnes Protocol — Cinematic Audiobook',
  }[product] || 'Product';

  const audioEbookText = audiobookEbookIncluded
    ? `

The Agnes Protocol — Cinematic Audiobook is available now.

Runtime: 12 hours and 23 minutes. MP3 and M4B formats included.

Your complimentary complete eBook is included with this audiobook purchase. It is not a separate purchase.
${downloadUrl ? `Download your eBook: ${downloadUrl}` : 'Your eBook download link is included when delivery can provide it.'}

Download instructions for the audiobook will be delivered separately by email following purchase.

This cinematic audiobook features AI-generated narration and character voices, combined with music and sound effects. The production was creatively directed, reviewed and approved by the author.`
    : `

Your cinematic audiobook order is confirmed. Download instructions will be delivered separately by email following purchase.`;

  const audioEbookHtml = audiobookEbookIncluded
    ? `
              <p style="margin:20px 0 0 0;font-size:16px;line-height:1.6;color:#0a0a0a;">
                <strong>The Agnes Protocol — Cinematic Audiobook is available now.</strong>
              </p>
              <p style="margin:12px 0 0 0;font-size:15px;line-height:1.6;color:#333333;">
                Runtime: 12 hours and 23 minutes. MP3 and M4B formats included.
              </p>
              <p style="margin:12px 0 0 0;font-size:15px;line-height:1.6;color:#333333;">
                Your complimentary complete eBook is included with this audiobook purchase. It is not a separate purchase.
              </p>
              ${downloadUrl ? `
              <div style="margin:24px 0;text-align:center;">
                <a href="${downloadUrl}" style="display:inline-block;padding:14px 28px;background-color:#00ff7f;color:#000000;text-decoration:none;border-radius:6px;font-weight:bold;font-size:16px;">
                  Download your eBook
                </a>
              </div>` : ''}
              <p style="margin:12px 0 0 0;font-size:14px;line-height:1.6;color:#333333;">
                Download instructions for the audiobook will be delivered separately by email following purchase.
              </p>
              <p style="margin:12px 0 0 0;font-size:14px;line-height:1.6;color:#333333;">
                This cinematic audiobook features AI-generated narration and character voices, combined with music and sound effects. The production was creatively directed, reviewed and approved by the author.
              </p>`
    : `
              <p style="margin:20px 0 0 0;font-size:14px;line-height:1.6;color:#333333;">
                Your cinematic audiobook order is confirmed. Download instructions will be delivered separately by email following purchase.
              </p>`;
  
  // eBook gets different subject
  const subject = product === 'ebook' 
    ? `Your eBook is ready: The Agnes Protocol`
    : `Order Confirmation - The Agnes Protocol ${productName}`;
  
  // Build points messaging based on award result
  let pointsText = '';
  let pointsHtml = '';
  
  if (pointsEarned > 0) {
    pointsText = totalPoints !== undefined 
      ? `\n🎉 You earned ${pointsEarned} points towards a free family vacation! Your total points: ${totalPoints}`
      : `\n🎉 You earned ${pointsEarned} points towards a free family vacation!`;
    
    pointsHtml = `
              <div style="background-color:#e8f5e9;border-left:4px solid #00ff7f;border-radius:6px;padding:20px;margin:20px 0;">
                <p style="margin:0 0 10px 0;font-size:16px;line-height:1.6;color:#0a0a0a;">
                  <strong>🎉 You earned ${pointsEarned} points towards a free family vacation!</strong>
                </p>
                ${totalPoints !== undefined ? `
                <p style="margin:0;font-size:14px;line-height:1.6;color:#333333;">
                  <strong>Your total points: ${totalPoints}</strong>
                </p>
                ` : ''}
              </div>`;
  } else {
    // Points were capped - explain why
    let reasonText = '';
    let optimizationTip = '';
    
    if (awardResult.reason === 'admin_resend') {
      reasonText =
        'This is a copy of your order confirmation, resent by our team. Your purchase and contest history are unchanged.';
      optimizationTip = 'If anything looks wrong, contact hello@theagnesprotocol.com.';
    } else if (awardResult.reason === 'daily_cap') {
      reasonText = 'No additional purchase points were awarded today because purchase points are capped at 500 points per day, and you\'ve already received today\'s purchase credit.';
      optimizationTip = 'Come back on a different day to purchase another catalog item — you can earn purchase points on up to three separate days.';
    } else if (awardResult.reason === 'lifetime_cap') {
      reasonText = 'No additional purchase points were awarded because you\'ve already earned purchase points on the maximum of three separate days.';
      optimizationTip = 'You\'ve maximized your purchase points! Keep participating in other ways to earn more points.';
    } else {
      reasonText = 'No additional purchase points were awarded for this purchase.';
      optimizationTip = 'Purchase points are awarded once per day, up to three separate days total.';
    }
    
    pointsText = `\n\n✅ Purchase recorded.\n\n${reasonText}\n\nHow to maximize points next time:\n${optimizationTip}\n\nNothing is broken — the contest is designed to reward multi-day participation.`;
    
    pointsHtml = `
              <div style="background-color:#fff3cd;border-left:4px solid #ffc107;border-radius:6px;padding:20px;margin:20px 0;">
                <p style="margin:0 0 10px 0;font-size:16px;line-height:1.6;color:#0a0a0a;">
                  <strong>✅ Purchase recorded.</strong>
                </p>
                <p style="margin:0 0 15px 0;font-size:14px;line-height:1.6;color:#333333;">
                  ${reasonText}
                </p>
                <div style="background-color:#f9f9f9;border-radius:4px;padding:15px;margin:15px 0 0 0;">
                  <p style="margin:0 0 8px 0;font-size:14px;line-height:1.6;color:#0a0a0a;">
                    <strong>How to maximize points next time:</strong>
                  </p>
                  <p style="margin:0;font-size:14px;line-height:1.6;color:#333333;">
                    ${optimizationTip}
                  </p>
                </div>
                <p style="margin:15px 0 0 0;font-size:13px;line-height:1.6;color:#666666;">
                  Nothing is broken — the contest is designed to reward multi-day participation.
                </p>
              </div>`;
  }

  const readerCtaText = claimAccountLink
    ? `

We found your purchase and created your reader profile.

Want to activate sharing rewards, contest tracking, early releases, and your reader dashboard?

Claim your reader account:
${claimAccountLink}
`
    : '';

  const readerCtaHtml = claimAccountLink
    ? `
              <div style="background-color:#ecfdf5;border-left:4px solid #00ff7f;border-radius:6px;padding:20px;margin:24px 0;">
                <p style="margin:0 0 12px 0;font-size:15px;line-height:1.6;color:#0a0a0a;">
                  We found your purchase and created your reader profile.
                </p>
                <p style="margin:0 0 16px 0;font-size:14px;line-height:1.6;color:#333333;">
                  Want to activate sharing rewards, contest tracking, early releases, and your reader dashboard?
                </p>
                <div style="text-align:center;margin-top:8px;">
                  <a href="${claimAccountLink}" style="display:inline-block;padding:12px 24px;background-color:#00ff7f;color:#000000;text-decoration:none;border-radius:6px;font-weight:bold;font-size:15px;">
                    Claim your reader account
                  </a>
                </div>
              </div>`
    : '';

  const text = `
Thank you for your purchase!

Order Details:
- Product: ${productName}
- Amount: $${amount} ${currency.toUpperCase()}
- Order ID: ${sessionId}
${pointsText}
${readerCtaText}

${(product === 'ebook' || product === 'paperback') && downloadUrl ? `
${product === 'ebook' ? 'Your eBook is ready for download! Click the link below to access your copy.' : 'As promised, your free eBook is ready! Click the link below to download your copy.'}

Best experience: Open in Apple Books or Google Play Books
On Windows: Right-click the file → Open with Microsoft Edge

Download link: ${downloadUrl}

If you have trouble accessing your eBook, please contact us at hello@theagnesprotocol.com.
` : product === 'audio_preorder' ? audioEbookText : `
Your order is being processed.
`}

If you have any questions, please contact us at hello@theagnesprotocol.com.

Thank you for being part of The Agnes Protocol community.

—Vector 🛰️
DeepQuill LLC
  `.trim();

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Order Confirmation</title>
</head>
<body style="margin:0;padding:0;background-color:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f5f5f5;">
    <tr>
      <td align="center" style="padding:40px 20px;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 4px rgba(0,0,0,0.1);">
          <tr>
            <td style="padding:40px 30px;">
              <h1 style="margin:0 0 20px 0;font-size:24px;color:#0a0a0a;">Thank you for your purchase!</h1>
              
              <p style="margin:0 0 20px 0;font-size:16px;line-height:1.6;color:#333333;">
                Your order has been received and is being processed.
              </p>
              
              <div style="background-color:#f9f9f9;border-radius:6px;padding:20px;margin:20px 0;">
                <h2 style="margin:0 0 15px 0;font-size:18px;color:#0a0a0a;">Order Details</h2>
                <p style="margin:8px 0;font-size:14px;line-height:1.6;color:#333333;">
                  <strong>Product:</strong> ${productName}
                </p>
                <p style="margin:8px 0;font-size:14px;line-height:1.6;color:#333333;">
                  <strong>Amount:</strong> $${amount} ${currency.toUpperCase()}
                </p>
                <p style="margin:8px 0;font-size:14px;line-height:1.6;color:#333333;">
                  <strong>Order ID:</strong> ${sessionId}
                </p>
              </div>
              
              ${pointsHtml}
              
              ${readerCtaHtml}
              
              ${(product === 'ebook' || product === 'paperback') && downloadUrl ? `
              <div style="margin:30px 0;text-align:center;">
                <p style="margin:0 0 12px 0;font-size:13px;line-height:1.5;color:#6b7280;">
                  Best experience: Open in Apple Books or Google Play Books
                </p>
                <a href="${downloadUrl}" style="display:inline-block;padding:14px 28px;background-color:#00ff7f;color:#000000;text-decoration:none;border-radius:6px;font-weight:bold;font-size:16px;">
                  ${product === 'ebook' ? 'Download eBook' : 'Download Your Free eBook'}
                </a>
                <p style="margin:12px 0 0 0;font-size:13px;line-height:1.5;color:#6b7280;">
                  On Windows: Right-click the file → Open with Microsoft Edge
                </p>
              </div>
              <p style="margin:20px 0 0 0;font-size:14px;line-height:1.6;color:#666666;">
                <strong>Having trouble?</strong> Contact us at <a href="mailto:hello@theagnesprotocol.com" style="color:#00ff7f;">hello@theagnesprotocol.com</a>
              </p>
              <p style="margin:10px 0 0 0;font-size:12px;line-height:1.6;color:#999999;">
                Tip: Add this email to your safe senders list to ensure you receive future updates.
              </p>
              ` : ''}
              ${product === 'audio_preorder' ? audioEbookHtml : ''}
              ${product === 'paperback' ? `
              <p style="margin:20px 0 0 0;font-size:14px;line-height:1.6;color:#333333;">
                <strong>Free eBook:</strong> As promised, you'll receive a separate email shortly with your free eBook download link.
              </p>
              ` : ''}
              
              <p style="margin:30px 0 0 0;font-size:14px;line-height:1.6;color:#666666;">
                If you have any questions about your order, please contact us at 
                <a href="mailto:hello@theagnesprotocol.com" style="color:#00ff7f;">hello@theagnesprotocol.com</a>.
              </p>
              
              <p style="margin:30px 0 0 0;font-size:14px;line-height:1.6;color:#666666;">
                Thank you for being part of The Agnes Protocol community.
              </p>
              
              <p style="margin:20px 0 0 0;font-size:13px;line-height:1.6;color:#999999;">
                —Vector 🛰️<br>
                DeepQuill LLC
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  return { subject, text, html };
}

/**
 * Standalone “claim reader profile” email (admin resend).
 * @param {{ claimAccountLink: string, toEmail?: string }} params
 */
function buildClaimReaderProfileEmail({ claimAccountLink, toEmail }) {
  const subject = 'Claim your reader profile — The Agnes Protocol';
  const text = `
We found your purchase and linked it to a reader profile for ${toEmail || 'your email'}.

Want to activate sharing rewards, contest tracking, early releases, and your reader dashboard?

Claim your reader account:
${claimAccountLink}

If you did not make this purchase, contact hello@theagnesprotocol.com.

—Vector 🛰️
DeepQuill LLC
  `.trim();

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Claim reader profile</title></head>
<body style="margin:0;padding:0;background-color:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f5f5f5;">
    <tr><td align="center" style="padding:40px 20px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 4px rgba(0,0,0,0.1);">
        <tr><td style="padding:40px 30px;">
          <h1 style="margin:0 0 16px 0;font-size:22px;color:#0a0a0a;">Claim your reader account</h1>
          <p style="margin:0 0 12px 0;font-size:15px;line-height:1.6;color:#333333;">
            We found your purchase and created your reader profile.
          </p>
          <p style="margin:0 0 20px 0;font-size:14px;line-height:1.6;color:#333333;">
            Want to activate sharing rewards, contest tracking, early releases, and your reader dashboard?
          </p>
          <div style="text-align:center;margin:24px 0;">
            <a href="${claimAccountLink}" style="display:inline-block;padding:14px 28px;background-color:#00ff7f;color:#000000;text-decoration:none;border-radius:6px;font-weight:bold;font-size:16px;">
              Claim your reader account
            </a>
          </div>
          <p style="margin:20px 0 0 0;font-size:13px;line-height:1.6;color:#666666;">
            Questions? <a href="mailto:hello@theagnesprotocol.com" style="color:#00ff7f;">hello@theagnesprotocol.com</a>
          </p>
          <p style="margin:20px 0 0 0;font-size:13px;line-height:1.6;color:#999999;">—Vector 🛰️<br>DeepQuill LLC</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>
  `.trim();

  return { subject, text, html };
}

function buildRememberPlaceEmail({ verifyLink, toEmail }) {
  const subject = 'Continue reading — The Agnes Protocol';
  const text = `
Hi,

Jody here. Tap the link below to confirm it's really you — then I'll remember where you stopped reading.

${verifyLink}

You can pick up on any phone, tablet, or computer.

If you didn't request this, you can ignore this email.

— Jody
The Agnes Protocol
  `.trim();

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Continue reading</title></head>
<body style="margin:0;padding:0;background-color:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f5f5f5;">
    <tr><td align="center" style="padding:40px 20px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;background-color:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 4px rgba(0,0,0,0.1);">
        <tr><td style="padding:40px 30px;">
          <h1 style="margin:0 0 16px 0;font-size:22px;color:#0a0a0a;">Continue where you left off</h1>
          <p style="margin:0 0 12px 0;font-size:15px;line-height:1.6;color:#333333;">
            Hi — Jody here. Confirm it's really you, and I'll remember where you stopped reading.
          </p>
          <p style="margin:0 0 20px 0;font-size:14px;line-height:1.6;color:#333333;">
            Pick up on any phone, tablet, or computer.
          </p>
          <div style="text-align:center;margin:24px 0;">
            <a href="${verifyLink}" style="display:inline-block;padding:14px 28px;background-color:#00e5cc;color:#000000;text-decoration:none;border-radius:6px;font-weight:bold;font-size:16px;">
              Remember my place
            </a>
          </div>
          <p style="margin:20px 0 0 0;font-size:13px;line-height:1.6;color:#666666;">
            If you didn't request this, you can ignore this email.
          </p>
          <p style="margin:20px 0 0 0;font-size:13px;line-height:1.6;color:#999999;">— Jody<br>The Agnes Protocol</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>
  `.trim();

  return { subject, text, html };
}

const CHAPTER_TITLES = {
  '1': 'Chapter 1',
  '2': 'Chapter 2',
  '9': 'Chapter 9',
  '45': 'Chapter 45',
};

/**
 * @param {{ downloadLink: string, continueLink: string, chapterId: string, toEmail: string }} params
 */
function buildChapterDeliveryEmail({ downloadLink, continueLink, chapterId, toEmail }) {
  const chapterTitle = CHAPTER_TITLES[String(chapterId)] || `Chapter ${chapterId}`;
  const siteBase = (
    process.env.SITE_URL ||
    process.env.NEXT_PUBLIC_SITE_URL ||
    'https://www.theagnesprotocol.com'
  ).replace(/\/$/, '');
  const jodyArtUrl = `${siteBase}/jody-icons/jody-em2.png`;

  const subject = `${chapterTitle} — from Jody`;

  const text = `
Hi,

It's Jody. As promised, here is ${chapterTitle} of The Agnes Protocol.

Download the chapter to read on your phone whenever you like:
${downloadLink}

When you're ready to continue your journey:
${continueLink}

Enjoy the read.

— Jody
The Agnes Protocol
  `.trim();

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${chapterTitle}</title></head>
<body style="margin:0;padding:0;background-color:#0a0a0a;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#0a0a0a;">
    <tr><td align="center" style="padding:32px 16px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:560px;background-color:#111111;border-radius:12px;overflow:hidden;border:1px solid rgba(0,255,229,0.25);">
        <tr><td style="padding:0;text-align:center;background:linear-gradient(180deg,#0d2a28 0%,#111111 100%);">
          <img src="${jodyArtUrl}" alt="Jody" width="120" height="120" style="object-fit:cover;object-position:50% 18%;display:block;margin:24px auto 8px;border-radius:50%;border:2px solid rgba(0,255,229,0.4);" />
        </td></tr>
        <tr><td style="padding:8px 28px 28px;">
          <p style="margin:0 0 12px 0;font-size:14px;color:#00ffe5;letter-spacing:0.04em;">Message from Jody</p>
          <h1 style="margin:0 0 16px 0;font-size:22px;color:#ffffff;font-weight:600;">Your ${chapterTitle} is ready</h1>
          <p style="margin:0 0 12px 0;font-size:15px;line-height:1.65;color:#d0ece8;">
            Hi — it's Jody. I sent ${chapterTitle} so you can save it, read at your own pace, and pick up again whenever you're ready.
          </p>
          <div style="text-align:center;margin:28px 0 16px;">
            <a href="${downloadLink}" style="display:inline-block;padding:14px 28px;background-color:#00ffe5;color:#001a18;text-decoration:none;border-radius:999px;font-weight:bold;font-size:16px;">
              Download Chapter
            </a>
          </div>
          <div style="text-align:center;margin:8px 0 24px;">
            <a href="${continueLink}" style="display:inline-block;padding:12px 24px;background-color:transparent;color:#00ffe5;text-decoration:none;border-radius:999px;font-weight:600;font-size:15px;border:1px solid rgba(0,255,229,0.5);">
              Continue Reading
            </a>
          </div>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#888888;">— Jody<br>The Agnes Protocol</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>
  `.trim();

  return { subject, text, html };
}

/**
 * Thank-you for an existing paid audiobook preorder.
 * Includes the complimentary eBook link. Does not describe a new purchase.
 */
function buildAudiobookPreorderThankYouEmail({ recipientName, downloadUrl }) {
  const name = String(recipientName || '').trim() || 'there';
  const subject = 'Your Agnes Protocol eBook is ready';
  const text = `
Hello ${name},

Thank you for purchasing the cinematic audiobook of The Agnes Protocol directly from DeepQuill.

The Agnes Protocol — Cinematic Audiobook is available now.

Your complimentary complete eBook is ready:
${downloadUrl}

This eBook is included with the audiobook purchase you already paid for. It is not a separate purchase, and it does not change that order.

Download instructions for the audiobook will be delivered separately by email following purchase.

This cinematic audiobook features AI-generated narration and character voices, combined with music and sound effects. The production was creatively directed, reviewed and approved by the author.

This download link remains valid while your complimentary access is active. If it expires, write to hello@theagnesprotocol.com and we will send a fresh link.

—Vector 🛰️
DeepQuill LLC
  `.trim();

  const html = `
<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>${subject}</title></head>
<body style="margin:0;padding:0;background-color:#f5f5f5;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background-color:#f5f5f5;">
    <tr><td align="center" style="padding:40px 20px;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="max-width:600px;background-color:#ffffff;border-radius:8px;">
        <tr><td style="padding:40px 30px;">
          <h1 style="margin:0 0 16px 0;font-size:24px;color:#0a0a0a;">Your eBook is ready</h1>
          <p style="margin:0 0 16px 0;font-size:16px;line-height:1.6;color:#333333;">Hello ${name},</p>
          <p style="margin:0 0 16px 0;font-size:16px;line-height:1.6;color:#333333;">Thank you for purchasing the cinematic audiobook of <strong>The Agnes Protocol</strong> directly from DeepQuill.</p>
          <p style="margin:0 0 16px 0;font-size:16px;line-height:1.6;color:#0a0a0a;"><strong>The Agnes Protocol — Cinematic Audiobook is available now.</strong></p>
          <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#333333;">Your complimentary complete eBook is included with the audiobook purchase you already paid for. It is not a separate purchase.</p>
          <div style="margin:24px 0;text-align:center;">
            <a href="${downloadUrl}" style="display:inline-block;padding:14px 28px;background-color:#00ff7f;color:#000000;text-decoration:none;border-radius:6px;font-weight:bold;font-size:16px;">Download your eBook</a>
          </div>
          <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#333333;">Download instructions for the audiobook will be delivered separately by email following purchase.</p>
          <p style="margin:0 0 16px 0;font-size:15px;line-height:1.6;color:#333333;">This cinematic audiobook features AI-generated narration and character voices, combined with music and sound effects. The production was creatively directed, reviewed and approved by the author.</p>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#666666;">If this link expires, write to hello@theagnesprotocol.com and we will send a fresh one.</p>
          <p style="margin:24px 0 0 0;font-size:13px;line-height:1.6;color:#999999;">—Vector 🛰️<br>DeepQuill LLC</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>
  `.trim();

  return { subject, text, html };
}

module.exports = {
  buildPurchaseConfirmationEmail,
  buildAudiobookPreorderThankYouEmail,
  buildClaimReaderProfileEmail,
  buildRememberPlaceEmail,
  buildChapterDeliveryEmail,
};

