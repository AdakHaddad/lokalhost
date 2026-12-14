-- Seed initial Ngijon RT 03 data for a fresh Supabase project
with desa as (
  insert into public.administrative_units (name, level, desa_name, kecamatan_name, kabupaten_name)
  values ('Ngijon', 'desa', 'Ngijon', 'Kapanewon Minggir', 'Kabupaten Sleman')
  returning id
),
rt03 as (
  insert into public.administrative_units (name, level, parent_id, desa_name, kecamatan_name, kabupaten_name)
  select 'RT 03', 'rt', id, 'Ngijon', 'Kapanewon Minggir', 'Kabupaten Sleman' from desa
  returning id
)
insert into public.population_stats (administrative_unit_id, total_penduduk, kepala_keluarga, laki_laki, perempuan)
select id, 482, 138, 236, 246 from rt03;

insert into public.announcements (title, content, author, category, is_new)
values
  ('Kerja Bakti Bersih Saluran Irigasi RT 03', 'Dimohon kehadiran seluruh warga RT 03 pada hari Minggu pukul 07.00 WIB di pertigaan Pos Ronda untuk kerja bakti membersihkan saluran air menjelang musim hujan.', 'Pak Budi (Ketua RT 03)', 'Kegiatan', true),
  ('Posyandu Lansia & Balita Bulan Ini', 'Pelayanan Posyandu akan dilaksanakan di Balai Dukuh Ngijon pada hari Rabu pukul 08.30 - 11.30 WIB.', 'Kader Kesehatan Desa', 'Kesehatan', true),
  ('Pemutakhiran Data Kartu Keluarga', 'Bagi warga yang mengalami perubahan anggota keluarga mohon melaporkan ke Sekretaris RT.', 'Sekretariat Desa', 'Administrasi', false);

insert into public.requests (requester_name, requester_rt, title, description, category, urgency, distance_meters, map_x, map_y)
values
  ('Sumiyatu', 'RT 03', 'Antar ke puskesmas', 'Sumiyatu, 71 tahun, kontrol rutin besok pagi pukul 08.00 dan belum ada yang bisa mengantar', 'Transport', 'Mendesak', 300, 57, 43),
  ('Andi', 'RT 03', 'Antar ke Bandara', 'Butuh tumpangan motor atau mobil ke YIA besok subuh jam 05.00, patungan bensin siap.', 'Transport', 'Normal', 200, 30, 36),
  ('Budi', 'RT 03', 'Pinjam tangga untuk perbaikan atap', 'Genteng bocor di bagian dapur, butuh pinjam tangga aluminium 3 meter sekitar 2 jam saja.', 'Alat', 'Normal', 50, 68, 58),
  ('Handayani', 'RT 01', 'Kelebihan kue hajatan 20 pcs', 'Masih ada kue kotak (lemper & risoles) layak konsumsi dari acara syukuran, silakan diambil di rumah.', 'Makanan', 'Normal', 1000, 25, 62);

with warga_conv as (
  insert into public.conversations (type, name, subtitle, initials, avatar_color, last_message, last_time)
  values ('group', 'Warga Desa', 'Grup Komunikasi Warga', 'WD', 'from-sky-600 to-teal-700', 'Pak Budi: Selamat pagi semuanya! Ada informasi terbaru mengenai kegiatan desa.', '09.12')
  returning id
)
insert into public.messages (conversation_id, sender_name, text)
select id, 'Pak Budi', 'Selamat pagi semuanya! Ada informasi terbaru mengenai kegiatan desa.' from warga_conv;
