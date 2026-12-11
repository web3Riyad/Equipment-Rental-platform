import nodemailer from 'nodemailer';

function createTransporter() {
  const user = process.env.SMTP_USER || process.env.EMAIL_USER;
  const pass = process.env.SMTP_PASS || process.env.EMAIL_PASS;

  if (!user || !pass) {
    return null;
  }

  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user, pass },
    });
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: { user, pass },
  });
}

export async function sendBookingCompletedEmails(booking) {
  const transporter = createTransporter();
  const fromAddress =
    process.env.SMTP_FROM ||
    process.env.SMTP_USER ||
    process.env.EMAIL_USER ||
    'noreply@equiprent.com';

  const equipmentName = booking.equipmentName || 'Equipment';
  const currency = booking.currency || 'BDT';
  const amount = Number(booking.totalAmount || 0).toLocaleString();
  const duration = `${booking.rentalStartDate || '—'} to ${booking.rentalEndDate || '—'}`;

  if (!transporter) {
    console.log(
      `[Email] SMTP credentials not configured; skipped completion email for booking ${booking._id} (${equipmentName}).`
    );
    return;
  }

  const jobs = [];

  // 1. Email to Renter / Customer
  if (booking.customerEmail) {
    jobs.push(
      transporter.sendMail({
        from: `"EquipRent" <${fromAddress}>`,
        to: booking.customerEmail,
        subject: `Rental Completed: ${equipmentName}`,
        text: `Hi ${booking.customerName || 'Customer'},\n\nYour rental for "${equipmentName}" (${duration}) has been marked as Completed.\nTotal Amount: ${currency} ${amount}\n\nThank you for using EquipRent!`,
        html: `
          <div style="font-family: Arial, sans-serif; color: #0F172A; line-height: 1.6;">
            <h2 style="color: #0F172A;">Rental Completed</h2>
            <p>Hi <strong>${booking.customerName || 'Customer'}</strong>,</p>
            <p>Your rental booking for <strong>${equipmentName}</strong> (${duration}) has been marked as <strong>Completed</strong>.</p>
            <p><strong>Total Amount:</strong> ${currency} ${amount}</p>
            <p>Thank you for choosing <strong>EquipRent</strong>!</p>
          </div>
        `,
      })
    );
  }

  // 2. Email to Equipment Owner
  if (booking.ownerEmail) {
    jobs.push(
      transporter.sendMail({
        from: `"EquipRent" <${fromAddress}>`,
        to: booking.ownerEmail,
        subject: `Equipment Rental Completed: ${equipmentName}`,
        text: `Hi ${booking.ownerName || 'Owner'},\n\nThe rental booking for your equipment "${equipmentName}" by ${booking.customerName || 'a customer'} (${duration}) has been marked as Completed.\nBooking Amount: ${currency} ${amount}\nYour available inventory has been updated automatically.\n\n— EquipRent`,
        html: `
          <div style="font-family: Arial, sans-serif; color: #0F172A; line-height: 1.6;">
            <h2 style="color: #0F172A;">Equipment Rental Completed</h2>
            <p>Hi <strong>${booking.ownerName || 'Owner'}</strong>,</p>
            <p>The rental for your equipment <strong>${equipmentName}</strong> by <strong>${booking.customerName || 'a customer'}</strong> (${duration}) is now <strong>Completed</strong>.</p>
            <p><strong>Booking Amount:</strong> ${currency} ${amount}</p>
            <p>Your available equipment quantity has been restored automatically.</p>
          </div>
        `,
      })
    );
  }

  const results = await Promise.allSettled(jobs);
  for (const r of results) {
    if (r.status === 'rejected') {
      console.error('[Email] Failed to send completion email:', r.reason);
    }
  }
}
