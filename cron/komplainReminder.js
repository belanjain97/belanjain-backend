// cron/komplainReminder.js
const pool = require("../db/db");

const checkUnresolvedComplaints = async () => {
  console.log("[CRON] Running Komplain Reminder check...");

  try {
    // Cari laporan yang sudah 3 hari tidak ditindak
    const result = await pool.query(`
      SELECT 
        l.*,
        p.nama as pelapor_nama,
        pr.nama_produk,
        t.nama_toko,
        t.id_pengguna as seller_id,
        EXTRACT(DAY FROM (NOW() - l.created_at)) as hari
      FROM laporan l
      JOIN pengguna p ON l.id_pelapor = p.id_pengguna
      LEFT JOIN produk pr ON l.id_target = pr.id_produk
      LEFT JOIN toko t ON l.id_toko = t.id_toko
      WHERE l.status IN ('menunggu', 'diproses')
        AND l.created_at < NOW() - INTERVAL '3 days'
        AND l.reminder_sent = false
      ORDER BY l.created_at ASC
    `);

    console.log(`[CRON] Found ${result.rows.length} unresolved complaints`);

    for (const item of result.rows) {
      // Notifikasi ke seller
      if (item.seller_id) {
        await pool.query(
          `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
           VALUES ($1, $2, $3, $4, $5)`,
          [
            item.seller_id,
            "⏰ PERINGATAN: Komplain Belum Ditindak Lanjuti!",
            `Komplain untuk produk "${item.nama_produk || "Anda"}" sudah ${Math.round(item.hari)} hari tanpa tindakan. Segera proses! ID: #${item.id_laporan}`,
            "komplain_reminder",
            JSON.stringify({
              id_laporan: item.id_laporan,
              hari: Math.round(item.hari),
              alasan: item.alasan,
            }),
          ],
        );

        console.log(
          `[CRON] Reminder sent to seller ${item.seller_id} for report #${item.id_laporan}`,
        );
      }

      // Notifikasi ke admin
      const adminResult = await pool.query(
        "SELECT id_pengguna FROM pengguna WHERE role = 'admin' LIMIT 1",
      );

      if (adminResult.rows.length > 0) {
        await pool.query(
          `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
           VALUES ($1, $2, $3, $4, $5)`,
          [
            adminResult.rows[0].id_pengguna,
            "⏰ ALERT: Komplain Seller Tidak Ditindak",
            `Seller "${item.nama_toko || "Toko"}" belum menanggapi komplain #${item.id_laporan} selama ${Math.round(item.hari)} hari.`,
            "admin_alert",
            JSON.stringify({
              id_laporan: item.id_laporan,
              seller: item.seller_id,
              hari: Math.round(item.hari),
            }),
          ],
        );
      }

      // Tandai sudah diremind
      await pool.query(
        `UPDATE laporan SET reminder_sent = true WHERE id_laporan = $1`,
        [item.id_laporan],
      );
    }

    // Cek laporan yang sudah 7 hari
    const severeResult = await pool.query(`
      SELECT 
        l.*,
        t.id_pengguna as seller_id,
        t.nama_toko
      FROM laporan l
      LEFT JOIN toko t ON l.id_toko = t.id_toko
      WHERE l.status IN ('menunggu', 'diproses')
        AND l.created_at < NOW() - INTERVAL '7 days'
        AND l.reminder_sent = true
        AND l.severe_reminder_sent = false
    `);

    console.log(
      `[CRON] Found ${severeResult.rows.length} severe complaints (>7 days)`,
    );

    for (const item of severeResult.rows) {
      const adminResult = await pool.query(
        "SELECT id_pengguna FROM pengguna WHERE role = 'admin' LIMIT 1",
      );

      if (adminResult.rows.length > 0) {
        await pool.query(
          `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
           VALUES ($1, $2, $3, $4, $5)`,
          [
            adminResult.rows[0].id_pengguna,
            "🚨 URGENT: Komplain 7 Hari Tidak Ditindak!",
            `Komplain #${item.id_laporan} sudah ${Math.round(item.hari)} hari! Segera ambil tindakan!`,
            "admin_urgent",
            JSON.stringify({
              id_laporan: item.id_laporan,
              seller: item.seller_id,
              hari: Math.round(item.hari),
            }),
          ],
        );
      }

      await pool.query(
        `UPDATE laporan SET severe_reminder_sent = true WHERE id_laporan = $1`,
        [item.id_laporan],
      );
    }

    console.log(
      `[CRON] Komplain reminder completed: ${result.rows.length} reminders, ${severeResult.rows.length} severe alerts`,
    );
  } catch (err) {
    console.error("[CRON] Error checking unresolved complaints:", err);
  }
};

module.exports = { checkUnresolvedComplaints };
