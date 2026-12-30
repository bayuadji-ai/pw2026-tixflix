const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  if (await prisma.film.count())
    return console.log("Data sudah ada, seed dilewati.");

  const genres = ["Aksi", "Drama", "Komedi", "Horor", "Animasi"];
  await prisma.genre.createMany({
    data: genres.map((nama) => ({ nama })),
    skipDuplicates: true,
  });

  const studios = [];
  for (const nama of ["Studio 1", "Studio 2"]) {
    studios.push(
      await prisma.studio.upsert({
        where: { nama },
        update: {},
        create: { nama, jumlahBaris: 5, kursiPerBaris: 8 },
      }),
    );
  }

  for (let i = 0; i < 10; i++) {
    const mulai = new Date();
    mulai.setUTCDate(mulai.getUTCDate() + 1 + Math.floor(i / 2));
    mulai.setUTCHours(6, 0, 0, 0); // 13.00 WIB

    await prisma.film.create({
      data: {
        judul: `Film Contoh ${i + 1}`,
        sinopsis: "Sinopsis contoh untuk pengujian.",
        durasiMenit: 90 + i * 5,
        posterUrl: "https://placehold.co/300x450",
        genres: { connect: [{ nama: genres[i % genres.length] }] },
        jadwal: {
          create: { studioId: studios[i % 2].id, mulai, harga: 35000 },
        },
      },
    });
  }
  console.log("Seed selesai.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
