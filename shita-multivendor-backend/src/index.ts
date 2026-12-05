import { ApolloServer } from '@apollo/server';
import { startStandaloneServer } from '@apollo/server/standalone';
import config from './config';
import database from './config/database';
import { typeDefs } from './graphql/typeDefs';
import { resolvers } from './graphql/resolvers';
import { authenticate, AuthContext } from './middleware/auth';
import { seedDatabase } from './utils/seed';
import { Restaurant } from './models/Restaurant';
import { Food } from './models/Food';
import { User } from './models/User';
import { hashPassword } from './utils/crypto';

// Initialize Apollo Server
const startServer = async () => {
  try {
    // Connect to database
    await database.connect();

    // Ensure admin user exists
    try {
      const adminCount = await User.countDocuments({ role: 'ADMIN' });
      if (adminCount === 0) {
        const hashed = await hashPassword('admin123');
        await User.create({ name: 'Admin', email: 'admin@shita.com', password: hashed, role: 'ADMIN', isActive: true });
        console.log('Created admin user');
      }
    } catch (e) {
      console.error('Admin seed error:', e);
    }

    // Auto-seed demo data if database is empty or stale
    try {
      const stale = await Restaurant.countDocuments({
        $or: [
          { shopType: null },
          { shopType: { $exists: false } },
          { shopType: { $ne: 'restaurant' } },
          { image: { $regex: 'placehold.co' } },
          { categories: { $size: 0 } },
          { categories: { $exists: false } },
        ],
      });
      // Always ensure demo/static restaurants & menus exist (idempotent: only missing ones are created)
      console.log('Ensuring demo/static restaurant data...');
      if (stale > 0) {
        console.log('Database stale, resetting restaurant data...');
        await Food.deleteMany({});
        await Restaurant.deleteMany({});
      }
      await seedDatabase();
      console.log('Seed complete');
    } catch (seedErr) {
      console.error('Seed error:', seedErr);
    }

    // Ensure existing restaurants have opening times (so mobile shows them as open)
    try {
      const allDays = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'].map((d) => ({
        day: d,
        times: [{ startTime: ['00', '00'], endTime: ['23', '59'] }],
      }));
      await Restaurant.updateMany(
        { $or: [{ openingTimes: { $exists: false } }, { openingTimes: { $size: 0 } }] },
        { $set: { openingTimes: allDays, isAvailable: true } }
      );
    } catch (e) {
      console.error('Opening times migration error:', e);
    }

    // Create Apollo Server
    const server = new ApolloServer<AuthContext>({
      typeDefs,
      resolvers,
      csrfPrevention: false,
      formatError: (error) => {
        console.error('GraphQL Error:', error);
        return {
          message: error.message,
          code: error.extensions?.code || 'INTERNAL_SERVER_ERROR',
          path: error.path,
        };
      },
    });

    // Start standalone server
    const { url } = await startStandaloneServer(server, {
      context: async ({ req }) => {
        const token = req.headers.authorization;
        const authContext = await authenticate(token);
        return authContext;
      },
      listen: { port: config.port, host: '0.0.0.0' },
    });

    console.log(`🚀 Server ready at ${url}`);
    console.log(`📊 GraphQL endpoint: ${url}graphql`);
    console.log(`🌍 Environment: ${config.env}`);

    // Graceful shutdown
    const shutdown = async () => {
      console.log('\n⏳ Shutting down gracefully...');
      await server.stop();
      await database.disconnect();
      console.log('✅ Server closed');
      process.exit(0);
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();
