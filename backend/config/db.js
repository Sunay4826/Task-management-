import prisma from "./prisma.js";

const connectDB = async () => {
  await prisma.$connect();
  console.log("Prisma connected to PostgreSQL");
};

export default connectDB;
