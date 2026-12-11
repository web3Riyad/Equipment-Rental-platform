import cron from 'node-cron';
import { ObjectId } from 'mongodb';
import { sendBookingCompletedEmails } from '../utils/emailService.js';

/**
 * Marks active/confirmed bookings as Completed once their rentalEndDate has passed
 * and restores the rented quantity back to the equipment inventory.
 */
export async function completeExpiredBookings({
  bookingsCollection,
  equipmentCollection,
}) {
  if (!bookingsCollection || !equipmentCollection) return 0;

  const now = new Date();
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate()
  );

  const activeBookings = await bookingsCollection
    .find({
      bookingStatus: { $in: ['Confirmed', 'Active'] },
    })
    .toArray();

  let updatedCount = 0;

  for (const booking of activeBookings) {
    if (!booking.rentalEndDate) continue;
    const endDate = new Date(booking.rentalEndDate);
    if (Number.isNaN(endDate.getTime())) continue;

    // Only mark Completed once the rental end date is strictly before today
    if (endDate < startOfToday) {
      const updateRes = await bookingsCollection.updateOne(
        {
          _id: booking._id,
          bookingStatus: { $in: ['Confirmed', 'Active'] },
        },
        {
          $set: {
            bookingStatus: 'Completed',
            completedAt: now,
            updatedAt: now,
          },
        }
      );

      if (updateRes.modifiedCount > 0) {
        updatedCount += 1;

        if (booking.equipmentId && ObjectId.isValid(booking.equipmentId)) {
          const qty = Math.max(1, Number(booking.requiredQuantity) || 1);
          await equipmentCollection.updateOne(
            { _id: new ObjectId(booking.equipmentId) },
            {
              $inc: { availableQuantity: qty },
              $set: { updatedAt: now },
            }
          );
        }

        // Send completion email notifications to Renter and Equipment Owner
        await sendBookingCompletedEmails(booking);
      }
    }
  }

  if (updatedCount > 0) {
    console.log(
      `[Cron] Automatically marked ${updatedCount} expired booking(s) as Completed.`
    );
  }

  return updatedCount;
}

export function startBookingStatusCron({
  bookingsCollection,
  equipmentCollection,
}) {
  // Run an initial sweep on startup
  completeExpiredBookings({ bookingsCollection, equipmentCollection }).catch(
    (err) => console.error('[Cron] Initial booking sweep failed:', err)
  );

  // Schedule to run every 15 minutes
  const task = cron.schedule('*/15 * * * *', () => {
    completeExpiredBookings({ bookingsCollection, equipmentCollection }).catch(
      (err) => console.error('[Cron] Scheduled booking update failed:', err)
    );
  });

  console.log('[Cron] Automated booking status job scheduled (every 15 minutes).');
  return task;
}
