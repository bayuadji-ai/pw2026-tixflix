export const MAX_KURSI_PER_PESANAN = 6;
export const MIN_KURSI_PER_PESANAN = 1;

export function buildSeatRows(jumlahBaris, kursiPerBaris) {
  const rows = [];
  for (let r = 0; r < jumlahBaris; r += 1) {
    const rowLabel = rowIndexToLabel(r);
    const seats = [];
    for (let c = 1; c <= kursiPerBaris; c += 1) {
      seats.push(`${rowLabel}${c}`);
    }
    rows.push({ rowLabel, seats });
  }
  return rows;
}

function rowIndexToLabel(index) {
  let n = index;
  let label = '';
  while (n >= 0) {
    label = String.fromCharCode(65 + (n % 26)) + label;
    n = Math.floor(n / 26) - 1;
  }
  return label;
}

export function validateSelectedSeats(seats, availableSeatSet) {
  if (!Array.isArray(seats)) {
    return { ok: false, error: 'Format pilihan kursi tidak valid.' };
  }

  const normalized = seats.map((s) => String(s).trim().toUpperCase());

  if (normalized.length < MIN_KURSI_PER_PESANAN) {
    return { ok: false, error: 'Pilih minimal 1 kursi.' };
  }

  if (normalized.length > MAX_KURSI_PER_PESANAN) {
    return {
      ok: false,
      error: `Maksimal ${MAX_KURSI_PER_PESANAN} kursi per pesanan.`,
    };
  }

  const unique = [...new Set(normalized)];
  if (unique.length !== normalized.length) {
    return { ok: false, error: 'Pilihan kursi tidak boleh ganda.' };
  }

  if (availableSeatSet) {
    for (const seat of unique) {
      if (!availableSeatSet.has(seat)) {
        return { ok: false, error: `Kursi ${seat} tidak tersedia di studio ini.` };
      }
    }
  }

  return { ok: true, seats: unique };
}

export function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export function formatTanggalWIB(dateInput) {
  const date = new Date(dateInput);
  return new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'short',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatJamWIB(dateInput) {
  const date = new Date(dateInput);
  const formatted = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${formatted.replace(':', '.')} WIB`;
}

export function generateBookingCode() {
  const now = new Date();
  const ymd = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .format(now)
    .replaceAll('-', '');
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `TIX-${ymd}-${rand}`;
}
