/* eslint-disable @typescript-eslint/no-explicit-any */
import mongoose from 'mongoose';

const dbConnection = {
  connect: async () => {
    try {
      // A host, user and password kept in separate variables lets a host hold the
      // credential without anyone pasting a full connection string around.
      const { MONGODB_HOST, MONGODB_USER, MONGODB_PASSWORD } = process.env;
      const composed =
        MONGODB_HOST && MONGODB_USER && MONGODB_PASSWORD
          ? `mongodb+srv://${encodeURIComponent(MONGODB_USER)}:${encodeURIComponent(MONGODB_PASSWORD)}@${MONGODB_HOST}/${process.env.DB_NAME || 'revquiz'}?retryWrites=true&w=majority`
          : undefined;

      // Support MONGODB_URI, MONGODB_URL (Railway), a composed host, DB_URL (local), or default
      const uri =
        process.env.MONGODB_URI || process.env.MONGODB_URL || composed || process.env.DB_URL || 'mongodb://localhost:27017';
      const dbName = process.env.DB_NAME;

      const options: mongoose.ConnectOptions = {};
      if (dbName && !process.env.MONGODB_URI && !process.env.MONGODB_URL) {
        options.dbName = dbName;
      }

      const conn = await mongoose.connect(uri, options);
      console.log(`Database Connected: ${conn.connection.host}`);
    } catch (err: any) {
      console.error(`Database Connection Error: ${err.message}`);
      process.exit(1);
    }
  },
  close: async () => {
    try {
      await mongoose.connection.close();
      console.log('Database Disconnected');
    } catch (err: any) {
      console.error(`Database Disconnection Error: ${err.message}`);
    }
  },
};

export default dbConnection;
