// controllers/laporan.js - FULL LENGKAP (TANPA NONAKTIF OTOMATIS)

const pool = require("../db/db");
const {
  success,
  error,
  created,
  notFound,
  badRequest,
  forbidden,
} = require("../middleware/responseFormatter");

// ================= GET LAPORAN BY TOKO (UNTUK SELLER) =================
const getLaporanByToko = async (req, res) => {
  const { id_toko } = req.params;
  const { page = 1, limit = 10, status } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  console.log("🔍 getLaporanByToko - id_toko:", id_toko);
  console.log("🔍 req.user:", req.user);

  const userId = req.user.id_pengguna;

  const cekToko = await pool.query(
    "SELECT id_toko FROM toko WHERE id_toko = $1 AND id_pengguna = $2",
    [id_toko, userId],
  );

  if (cekToko.rows.length === 0) {
    return forbidden(res, "Anda tidak memiliki akses ke toko ini");
  }

  try {
    let query = `
      SELECT 
        l.id_laporan,
        l.id_pelapor,
        l.tipe_target,
        l.id_target,
        l.alasan,
        l.status,
        l.respon_seller,
        l.respon_seller_at,
        l.catatan_admin,
        l.admin_note,
        l.created_at,
        l.updated_at,
        l.id_toko,
        l.id_produk,
        p.nama as pelapor_nama,
        p.email as pelapor_email,
        p.url_foto as pelapor_foto,
        pr.nama_produk,
        pr.url_gambar as produk_gambar,
        pr.harga as produk_harga,
        pr.stok as produk_stok,
        t.nama_toko,
        t.logo_toko as toko_logo
      FROM laporan l
      JOIN pengguna p ON l.id_pelapor = p.id_pengguna
      LEFT JOIN produk pr ON l.id_produk = pr.id_produk
      LEFT JOIN toko t ON l.id_toko = t.id_toko
      WHERE l.id_toko = $1
    `;
    let countQuery = "SELECT COUNT(*) FROM laporan WHERE id_toko = $1";
    const params = [id_toko];
    let paramIndex = 2;

    if (status) {
      query += ` AND l.status = $${paramIndex}`;
      countQuery += ` AND status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    query += ` ORDER BY 
      CASE l.status 
        WHEN 'menunggu' THEN 1 
        WHEN 'diproses' THEN 2 
        WHEN 'direspon' THEN 3 
        ELSE 4 
      END,
      l.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), offset);

    const totalResult = await pool.query(countQuery, [id_toko]);
    const totalData = parseInt(totalResult.rows[0].count);
    const totalPage = Math.ceil(totalData / parseInt(limit));

    const result = await pool.query(query, params);

    const formattedData = result.rows.map((item) => ({
      id_laporan: item.id_laporan,
      id_pelapor: item.id_pelapor,
      pelapor_nama: item.pelapor_nama,
      pelapor_email: item.pelapor_email,
      pelapor_foto: item.pelapor_foto,
      tipe_target: item.tipe_target,
      id_target: item.id_target,
      alasan: item.alasan,
      status: item.status,
      respon_seller: item.respon_seller,
      respon_seller_at: item.respon_seller_at,
      catatan_admin: item.catatan_admin || item.admin_note,
      created_at: item.created_at,
      updated_at: item.updated_at,
      produk: {
        id_produk: item.id_produk,
        nama_produk: item.nama_produk || "Produk tidak ditemukan",
        url_gambar: item.produk_gambar || "https://via.placeholder.com/100",
        harga: item.produk_harga || 0,
        stok: item.produk_stok || 0,
      },
      toko: {
        id_toko: item.id_toko,
        nama_toko: item.nama_toko,
        logo_toko: item.toko_logo,
      },
    }));

    return success(
      res,
      {
        data: formattedData,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total_data: totalData,
          total_page: totalPage,
          filters: { status },
        },
      },
      "Laporan toko retrieved successfully",
    );
  } catch (err) {
    console.error("❌ Error in getLaporanByToko:", err);
    return error(res, "Server error: " + err.message, 500);
  }
};

// ================= GET LAPORAN BY PELAPOR (CUSTOMER) =================
const getLaporanByPelapor = async (req, res) => {
  const { id_pelapor } = req.params;
  const { page = 1, limit = 10 } = req.query;
  const offset = (parseInt(page) - 1) * parseInt(limit);

  console.log("🔍 getLaporanByPelapor - id_pelapor:", id_pelapor);

  try {
    const userCheck = await pool.query(
      "SELECT id_pengguna FROM pengguna WHERE id_pengguna = $1",
      [id_pelapor],
    );

    if (userCheck.rows.length === 0) {
      return notFound(res, "Pengguna tidak ditemukan");
    }

    const totalResult = await pool.query(
      "SELECT COUNT(*) FROM laporan WHERE id_pelapor = $1",
      [id_pelapor],
    );
    const totalData = parseInt(totalResult.rows[0].count);
    const totalPage = Math.ceil(totalData / parseInt(limit));

    const result = await pool.query(
      `
      SELECT 
        l.id_laporan,
        l.id_pelapor,
        l.tipe_target,
        l.id_target,
        l.alasan,
        l.status,
        l.respon_seller,
        l.respon_seller_at,
        l.catatan_admin,
        l.admin_note,
        l.created_at,
        l.updated_at,
        l.id_toko,
        l.id_produk,
        pr.nama_produk,
        pr.url_gambar as produk_gambar,
        t.nama_toko
      FROM laporan l
      LEFT JOIN produk pr ON l.id_produk = pr.id_produk
      LEFT JOIN toko t ON l.id_toko = t.id_toko
      WHERE l.id_pelapor = $1 
      ORDER BY l.created_at DESC
      LIMIT $2 OFFSET $3
      `,
      [id_pelapor, parseInt(limit), offset],
    );

    return success(
      res,
      {
        data: result.rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total_data: totalData,
          total_page: totalPage,
        },
      },
      "Reports retrieved successfully",
    );
  } catch (err) {
    console.error("❌ Error in getLaporanByPelapor:", err);
    return error(res, "Server error: " + err.message, 500);
  }
};

// ================= GET SEMUA LAPORAN (ADMIN ONLY) =================
const getAllLaporan = async (req, res) => {
  const { role, page = 1, limit = 10, status } = req.query;
  if (role !== "admin") {
    return forbidden(res, "Hanya admin yang bisa melihat semua laporan");
  }

  const offset = (parseInt(page) - 1) * parseInt(limit);

  try {
    let query = `
      SELECT 
        l.*, 
        p.nama as pelapor_nama, 
        p.email as pelapor_email,
        pr.nama_produk,
        t.nama_toko,
        t.id_pengguna as seller_id
      FROM laporan l
      JOIN pengguna p ON l.id_pelapor = p.id_pengguna
      LEFT JOIN produk pr ON l.id_produk = pr.id_produk
      LEFT JOIN toko t ON l.id_toko = t.id_toko
    `;
    let countQuery = "SELECT COUNT(*) FROM laporan";
    const params = [];
    let paramIndex = 1;

    if (status) {
      query += ` WHERE l.status = $${paramIndex}`;
      countQuery += ` WHERE status = $${paramIndex}`;
      params.push(status);
      paramIndex++;
    }

    query += ` ORDER BY 
      CASE l.status 
        WHEN 'menunggu' THEN 1 
        WHEN 'diproses' THEN 2 
        WHEN 'direspon' THEN 3 
        ELSE 4 
      END,
      l.created_at DESC
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), offset);

    const totalResult = await pool.query(countQuery, status ? [status] : []);
    const totalData = parseInt(totalResult.rows[0].count);
    const totalPage = Math.ceil(totalData / parseInt(limit));

    const result = await pool.query(query, params);

    return success(
      res,
      {
        data: result.rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total_data: totalData,
          total_page: totalPage,
          filters: { status },
        },
      },
      "All reports retrieved successfully",
    );
  } catch (err) {
    console.error("❌ Error in getAllLaporan:", err);
    return error(res, "Server error: " + err.message, 500);
  }
};

// ================= CREATE LAPORAN (CUSTOMER) =================
const createLaporan = async (req, res) => {
  console.log("🔍 createLaporan called");
  console.log("🔍 req.body:", req.body);
  console.log("🔍 req.user:", req.user);

  const { id_pelapor, tipe_target, id_target, alasan } = req.body;

  if (!id_pelapor) {
    return badRequest(res, "id_pelapor wajib diisi");
  }
  if (!tipe_target) {
    return badRequest(res, "tipe_target wajib diisi");
  }
  if (!id_target) {
    return badRequest(res, "id_target wajib diisi");
  }
  if (!alasan) {
    return badRequest(res, "alasan wajib diisi");
  }

  if (tipe_target !== "produk" && tipe_target !== "penjual") {
    return badRequest(res, 'tipe_target harus "produk" atau "penjual"');
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    let id_toko = null;
    let id_produk = null;
    let seller_id = null;
    let produk_nama = "";

    if (tipe_target === "produk") {
      console.log("🔍 Mencari produk dengan id:", id_target);

      const produkResult = await client.query(
        `SELECT p.id_toko, p.nama_produk, t.id_pengguna as seller_id 
         FROM produk p
         JOIN toko t ON p.id_toko = t.id_toko
         WHERE p.id_produk = $1`,
        [id_target],
      );

      console.log("🔍 Hasil query produk:", produkResult.rows);

      if (produkResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return notFound(res, "Produk tidak ditemukan");
      }

      id_toko = produkResult.rows[0].id_toko;
      id_produk = id_target;
      seller_id = produkResult.rows[0].seller_id;
      produk_nama = produkResult.rows[0].nama_produk;

      console.log("✅ Produk ditemukan:", {
        id_toko,
        id_produk,
        seller_id,
        produk_nama,
      });
    } else if (tipe_target === "penjual") {
      console.log("🔍 Mencari toko dengan id:", id_target);

      const tokoResult = await client.query(
        `SELECT id_toko, id_pengguna as seller_id, nama_toko 
         FROM toko 
         WHERE id_toko = $1`,
        [id_target],
      );

      console.log("🔍 Hasil query toko:", tokoResult.rows);

      if (tokoResult.rows.length === 0) {
        await client.query("ROLLBACK");
        return notFound(res, "Toko tidak ditemukan");
      }

      id_toko = id_target;
      seller_id = tokoResult.rows[0].seller_id;
    }

    console.log("🔍 Inserting laporan...");
    console.log("📦 Data:", {
      id_pelapor,
      tipe_target,
      id_target,
      alasan,
      id_toko,
      id_produk,
    });

    const result = await client.query(
      `INSERT INTO laporan 
       (id_pelapor, tipe_target, id_target, alasan, id_toko, id_produk, status) 
       VALUES ($1, $2, $3, $4, $5, $6, 'menunggu') 
       RETURNING *`,
      [id_pelapor, tipe_target, id_target, alasan, id_toko, id_produk],
    );

    console.log("✅ Laporan berhasil diinsert:", result.rows[0]);

    if (seller_id) {
      console.log("🔍 Mengirim notifikasi ke seller:", seller_id);

      await client.query(
        `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
         VALUES ($1, $2, $3, $4, $5)`,
        [
          seller_id,
          "⚠️ Ada Komplain dari Pembeli",
          `Produk "${produk_nama || "Anda"}" dikomplain oleh pembeli. Segera tindak lanjuti!`,
          "komplain",
          JSON.stringify({
            id_laporan: result.rows[0].id_laporan,
            alasan: alasan,
            tipe_target: tipe_target,
          }),
        ],
      );
    }

    const adminResult = await client.query(
      "SELECT id_pengguna FROM pengguna WHERE role = 'admin' LIMIT 1",
    );

    if (adminResult.rows.length > 0) {
      console.log(
        "🔍 Mengirim notifikasi ke admin:",
        adminResult.rows[0].id_pengguna,
      );

      await client.query(
        `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
         VALUES ($1, $2, $3, $4, $5)`,
        [
          adminResult.rows[0].id_pengguna,
          "📋 Laporan Baru Masuk",
          `Laporan baru dari pembeli: ${alasan.substring(0, 100)}...`,
          "admin_laporan",
          JSON.stringify({
            id_laporan: result.rows[0].id_laporan,
            pelapor: id_pelapor,
          }),
        ],
      );
    }

    await client.query("COMMIT");

    console.log("✅ Transaksi berhasil!");
    return created(
      res,
      result.rows[0],
      "Laporan berhasil dibuat. Seller akan segera menindaklanjuti.",
    );
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("❌ ERROR di createLaporan:", err);
    console.error("❌ Error stack:", err.stack);
    return error(res, "Server error: " + err.message, 500);
  } finally {
    client.release();
  }
};

// ================= SELLER RESPON LAPORAN =================
const sellerResponLaporan = async (req, res) => {
  const { id } = req.params;
  const { respon } = req.body;
  const sellerId = req.user.id_pengguna;

  if (!respon || respon.trim() === "") {
    return badRequest(res, "Respon wajib diisi");
  }

  try {
    const cek = await pool.query(
      `SELECT l.*, t.id_pengguna as seller_id, p.nama as pelapor_nama
       FROM laporan l
       LEFT JOIN produk pr ON l.id_produk = pr.id_produk
       LEFT JOIN toko t ON l.id_toko = t.id_toko
       LEFT JOIN pengguna p ON l.id_pelapor = p.id_pengguna
       WHERE l.id_laporan = $1`,
      [id],
    );

    if (cek.rows.length === 0) {
      return notFound(res, "Laporan tidak ditemukan");
    }

    const laporan = cek.rows[0];

    if (laporan.seller_id !== sellerId) {
      return forbidden(res, "Anda tidak memiliki akses ke laporan ini");
    }

    if (laporan.status === "selesai" || laporan.status === "ditolak") {
      return badRequest(res, "Laporan sudah selesai atau ditolak");
    }

    const result = await pool.query(
      `UPDATE laporan 
       SET respon_seller = $1, 
           respon_seller_at = CURRENT_TIMESTAMP,
           status = 'direspon',
           updated_at = CURRENT_TIMESTAMP
       WHERE id_laporan = $2 
       RETURNING *`,
      [respon, id],
    );

    await pool.query(
      `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
       VALUES ($1, $2, $3, $4, $5)`,
      [
        laporan.id_pelapor,
        "📩 Seller Merespon Komplain Anda",
        `Seller telah merespon komplain Anda: "${respon.substring(0, 100)}..."`,
        "komplain_respon",
        JSON.stringify({
          id_laporan: id,
          respon: respon,
        }),
      ],
    );

    const adminResult = await pool.query(
      "SELECT id_pengguna FROM pengguna WHERE role = 'admin' LIMIT 1",
    );

    if (adminResult.rows.length > 0) {
      await pool.query(
        `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
         VALUES ($1, $2, $3, $4, $5)`,
        [
          adminResult.rows[0].id_pengguna,
          "📩 Seller Merespon Komplain",
          `Seller telah merespon komplain #${id}`,
          "admin_laporan",
          JSON.stringify({
            id_laporan: id,
            respon: respon,
          }),
        ],
      );
    }

    return success(res, result.rows[0], "Respon berhasil dikirim");
  } catch (err) {
    console.error("❌ Error in sellerResponLaporan:", err);
    return error(res, "Server error: " + err.message, 500);
  }
};

// ================= ADMIN TEGUR / BERI CATATAN =================
const adminNoteLaporan = async (req, res) => {
  const { id } = req.params;
  const { catatan_admin, action } = req.body;

  if (req.user.role !== "admin") {
    return forbidden(res, "Hanya admin yang bisa memberi catatan");
  }

  if (!catatan_admin || catatan_admin.trim() === "") {
    return badRequest(res, "Catatan admin wajib diisi");
  }

  try {
    const cek = await pool.query(
      `SELECT l.*, t.id_pengguna as seller_id
       FROM laporan l
       LEFT JOIN toko t ON l.id_toko = t.id_toko
       WHERE l.id_laporan = $1`,
      [id],
    );

    if (cek.rows.length === 0) {
      return notFound(res, "Laporan tidak ditemukan");
    }

    const laporan = cek.rows[0];

    const result = await pool.query(
      `UPDATE laporan 
       SET catatan_admin = $1, 
           updated_at = CURRENT_TIMESTAMP
       WHERE id_laporan = $2 
       RETURNING *`,
      [catatan_admin, id],
    );

    if (laporan.seller_id) {
      let judul = "📋 Catatan Admin";
      let pesan = `Admin memberikan catatan pada komplain #${id}: ${catatan_admin.substring(0, 100)}...`;

      if (action === "warning") {
        judul = "⚠️ PERINGATAN dari Admin";
        pesan = `Admin memberikan peringatan untuk komplain #${id}. Segera tindak lanjuti!`;
      }

      await pool.query(
        `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
         VALUES ($1, $2, $3, $4, $5)`,
        [
          laporan.seller_id,
          judul,
          pesan,
          "admin_teguran",
          JSON.stringify({
            id_laporan: id,
            catatan: catatan_admin,
            action: action || "note",
          }),
        ],
      );
    }

    await pool.query(
      `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
       VALUES ($1, $2, $3, $4, $5)`,
      [
        laporan.id_pelapor,
        "📋 Admin Memproses Komplain Anda",
        `Admin telah memproses komplain Anda. Status: ${laporan.status}`,
        "komplain_status",
        JSON.stringify({
          id_laporan: id,
          status: laporan.status,
        }),
      ],
    );

    return success(res, result.rows[0], "Catatan admin berhasil ditambahkan");
  } catch (err) {
    console.error("❌ Error in adminNoteLaporan:", err);
    return error(res, "Server error: " + err.message, 500);
  }
};

// ================= UPDATE STATUS LAPORAN (TANPA NONAKTIF OTOMATIS) =================
const updateStatusLaporan = async (req, res) => {
  const { id } = req.params;
  const { status, catatan_admin } = req.body;
  const userRole = req.user.role;
  const userId = req.user.id_pengguna;

  const allowedStatus = [
    "menunggu",
    "diproses",
    "direspon",
    "selesai",
    "ditolak",
  ];
  if (!allowedStatus.includes(status)) {
    return badRequest(
      res,
      `Status tidak valid. Hanya: ${allowedStatus.join(", ")}`,
    );
  }

  try {
    const cek = await pool.query(
      `SELECT l.*, t.id_pengguna as seller_id
       FROM laporan l
       LEFT JOIN toko t ON l.id_toko = t.id_toko
       WHERE l.id_laporan = $1`,
      [id],
    );

    if (cek.rows.length === 0) {
      return notFound(res, "Laporan tidak ditemukan");
    }

    const laporan = cek.rows[0];

    // Cek akses
    if (userRole === "penjual") {
      if (laporan.seller_id !== userId) {
        return forbidden(res, "Anda tidak memiliki akses ke laporan ini");
      }
      if (status !== "selesai" && status !== "ditolak") {
        return badRequest(
          res,
          "Seller hanya bisa mengubah ke SELESAI atau DITOLAK",
        );
      }
    } else if (userRole === "admin") {
      if (status === "selesai" && !catatan_admin) {
        return badRequest(
          res,
          "Admin harus memberikan catatan untuk menyelesaikan laporan",
        );
      }
    } else {
      return forbidden(res, "Anda tidak memiliki akses");
    }

    // 🔥 UPDATE STATUS SAJA - TANPA MENONAKTIFKAN PRODUK
    const result = await pool.query(
      `UPDATE laporan 
       SET status = $1, 
           catatan_admin = COALESCE($2, catatan_admin),
           updated_at = CURRENT_TIMESTAMP,
           resolved_by = $3
       WHERE id_laporan = $4 
       RETURNING *`,
      [status, catatan_admin, userId, id],
    );

    // Notifikasi ke pelapor
    await pool.query(
      `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
       VALUES ($1, $2, $3, $4, $5)`,
      [
        laporan.id_pelapor,
        `📋 Status Komplain Diperbarui`,
        `Komplain Anda telah diperbarui menjadi: ${status.toUpperCase()}`,
        "komplain_status",
        JSON.stringify({
          id_laporan: id,
          status: status,
        }),
      ],
    );

    // Notifikasi ke seller
    if (laporan.seller_id && laporan.seller_id !== userId) {
      await pool.query(
        `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
         VALUES ($1, $2, $3, $4, $5)`,
        [
          laporan.seller_id,
          `📋 Status Komplain Diperbarui`,
          `Komplain #${id} telah diperbarui menjadi: ${status.toUpperCase()}`,
          "komplain_status",
          JSON.stringify({
            id_laporan: id,
            status: status,
          }),
        ],
      );
    }

    return success(res, result.rows[0], "Status laporan diupdate");
  } catch (err) {
    console.error("❌ Error in updateStatusLaporan:", err);
    return error(res, "Server error: " + err.message, 500);
  }
};

// ================= GET LAPORAN BY ID (DETAIL) =================
const getLaporanById = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id_pengguna;
  const userRole = req.user.role;

  try {
    const result = await pool.query(
      `
      SELECT 
        l.*,
        p.nama as pelapor_nama,
        p.email as pelapor_email,
        pr.nama_produk,
        pr.url_gambar as produk_gambar,
        t.nama_toko,
        t.id_pengguna as seller_id
      FROM laporan l
      JOIN pengguna p ON l.id_pelapor = p.id_pengguna
      LEFT JOIN produk pr ON l.id_produk = pr.id_produk
      LEFT JOIN toko t ON l.id_toko = t.id_toko
      WHERE l.id_laporan = $1
      `,
      [id],
    );

    if (result.rows.length === 0) {
      return notFound(res, "Laporan tidak ditemukan");
    }

    const laporan = result.rows[0];

    if (
      userRole !== "admin" &&
      laporan.id_pelapor !== userId &&
      laporan.seller_id !== userId
    ) {
      return forbidden(res, "Anda tidak memiliki akses ke laporan ini");
    }

    return success(res, laporan, "Laporan detail retrieved successfully");
  } catch (err) {
    console.error("❌ Error in getLaporanById:", err);
    return error(res, "Server error: " + err.message, 500);
  }
};

// ================= GET STATISTIK LAPORAN UNTUK SELLER =================
const getStatistikLaporanSeller = async (req, res) => {
  const { id_toko } = req.params;
  const userId = req.user.id_pengguna;

  const cekToko = await pool.query(
    "SELECT id_toko FROM toko WHERE id_toko = $1 AND id_pengguna = $2",
    [id_toko, userId],
  );

  if (cekToko.rows.length === 0) {
    return forbidden(res, "Anda tidak memiliki akses ke toko ini");
  }

  try {
    const result = await pool.query(
      `
      SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'menunggu' THEN 1 END) as menunggu,
        COUNT(CASE WHEN status = 'diproses' THEN 1 END) as diproses,
        COUNT(CASE WHEN status = 'direspon' THEN 1 END) as direspon,
        COUNT(CASE WHEN status = 'selesai' THEN 1 END) as selesai,
        COUNT(CASE WHEN status = 'ditolak' THEN 1 END) as ditolak
      FROM laporan
      WHERE id_toko = $1
      `,
      [id_toko],
    );

    return success(res, result.rows[0], "Statistik laporan retrieved");
  } catch (err) {
    console.error("❌ Error in getStatistikLaporanSeller:", err);
    return error(res, "Server error: " + err.message, 500);
  }
};

// ================= 🔥 ADMIN BLOKIR PRODUK (ENDPOINT TERPISAH) =================
const blockProduct = async (req, res) => {
  const { id_laporan } = req.params;
  const { reason } = req.body;

  if (req.user.role !== "admin") {
    return forbidden(res, "Hanya admin yang bisa memblokir produk");
  }

  try {
    const laporan = await pool.query(
      "SELECT id_target, tipe_target, id_toko, seller_id FROM laporan WHERE id_laporan = $1",
      [id_laporan],
    );

    if (laporan.rows.length === 0) {
      return notFound(res, "Laporan tidak ditemukan");
    }

    const data = laporan.rows[0];

    if (data.tipe_target === "produk") {
      await pool.query("UPDATE produk SET aktif = false WHERE id_produk = $1", [
        data.id_target,
      ]);

      // Notifikasi ke seller
      if (data.seller_id) {
        await pool.query(
          `INSERT INTO notifikasi (id_pengguna, judul, pesan, tipe, data) 
           VALUES ($1, $2, $3, $4, $5)`,
          [
            data.seller_id,
            "🚫 Produk Dinonaktifkan oleh Admin",
            `Produk Anda telah dinonaktifkan oleh admin. Alasan: ${reason || "Melanggar kebijakan"}`,
            "produk_nonaktif",
            JSON.stringify({
              id_produk: data.id_target,
              reason: reason,
            }),
          ],
        );
      }
    } else if (data.tipe_target === "penjual") {
      await pool.query("UPDATE toko SET aktif = false WHERE id_toko = $1", [
        data.id_toko,
      ]);
      await pool.query(
        "UPDATE pengguna SET aktif = false WHERE id_pengguna = $1",
        [data.seller_id],
      );
      await pool.query("UPDATE produk SET aktif = false WHERE id_toko = $1", [
        data.id_toko,
      ]);
    }

    return success(res, null, "Produk/Toko berhasil dinonaktifkan");
  } catch (err) {
    console.error("❌ Error in blockProduct:", err);
    return error(res, "Server error: " + err.message, 500);
  }
};

module.exports = {
  getLaporanByToko,
  getLaporanByPelapor,
  getAllLaporan,
  createLaporan,
  sellerResponLaporan,
  adminNoteLaporan,
  updateStatusLaporan,
  getLaporanById,
  getStatistikLaporanSeller,
  blockProduct,
};
