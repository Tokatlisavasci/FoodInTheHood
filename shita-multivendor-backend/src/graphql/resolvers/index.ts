import { GraphQLScalarType, Kind } from 'graphql';
import { authResolvers } from './auth';
import { restaurantResolvers } from './restaurant';
import { orderResolvers } from './order';
import { shopTypeResolvers } from './shopType';
import { cuisineResolvers } from './cuisine';
import { Food } from '../../models/Food';
import { Category } from '../../models/Category';
import { SubCategory } from '../../models/SubCategory';
import { Addon } from '../../models/Addon';
import { Coupon } from '../../models/Coupon';
import { Zone } from '../../models/Zone';

// Date scalar resolver
const dateScalar = new GraphQLScalarType({
  name: 'Date',
  description: 'Date custom scalar type',
  serialize(value: any) {
    if (value instanceof Date) {
      return value.toISOString();
    }
    throw Error('GraphQL Date Scalar serializer expected a `Date` object');
  },
  parseValue(value: any) {
    if (typeof value === 'string') {
      return new Date(value);
    }
    throw new Error('GraphQL Date Scalar parser expected a `string`');
  },
  parseLiteral(ast) {
    if (ast.kind === Kind.STRING) {
      return new Date(ast.value);
    }
    return null;
  },
});

// Merge all resolvers
export const resolvers = {
  Date: dateScalar,

  Query: {
    ...authResolvers.Query,
    ...restaurantResolvers.Query,
    ...orderResolvers.Query,
    ...shopTypeResolvers.Query,
    ...cuisineResolvers.Query,
    
    // Compatibility resolvers
    food: async (_: any, { restaurant }: { restaurant: string }) => {
      return await Food.find({ restaurant }).populate('category').populate('restaurant');
    },
    categories: async () => {
      return await Category.find().sort({ createdAt: -1 });
    },
    subCategories: async () => {
      return await SubCategory.find().sort({ createdAt: -1 });
    },
    subCategory: async (_: any, { _id }: { _id: string }) => {
      return await SubCategory.findById(_id);
    },
    subCategoriesByParentId: async (_: any, { parentCategoryId }: { parentCategoryId: string }) => {
      return await SubCategory.find({ parentCategoryId });
    },
    popularFoodItems: async () => {
      return await Food.find({ isPopular: true }).limit(10);
    },
    addons: async () => {
      return await Addon.find();
    },
    zones: async () => {
      return await Zone.find();
    },
    zone: async (_: any, { id }: { id: string }) => {
      return await Zone.findById(id);
    },
    coupons: async () => {
      return await Coupon.find();
    },
    getConfiguration: async () => ({
      _id: '1',
      currency: 'USD',
      currencySymbol: '$',
      deliveryRate: 5,
      isPaidVersion: true,
      skipEmailVerification: true,
      skipPhoneVerification: true,
    }),
    getTaxation: async () => ({
      _id: '1',
      taxationCharges: 5,
      enabled: true,
    }),
    getTipping: async () => ({
      _id: '1',
      tipVariations: [5, 10, 15, 20],
      enabled: true,
    }),
    riders: async () => [],
    rider: async () => null,
    availableRiders: async () => [],
  },

  Mutation: {
    ...authResolvers.Mutation,
    ...restaurantResolvers.Mutation,
    ...orderResolvers.Mutation,
    ...shopTypeResolvers.Mutation,
    ...cuisineResolvers.Mutation,
    
    // Food mutations (compat)
    createFood: async (_: any, { foodInput }: any) => {
      const food = await Food.create({
        ...foodInput,
        isOutOfStock: false,
      });
      return await food.populate(['restaurant', 'category']);
    },
    editFood: async (_: any, { foodInput }: any) => {
      const { _id, ...updates } = foodInput;
      return await Food.findByIdAndUpdate(_id, { $set: updates }, { new: true }).populate(['restaurant', 'category']);
    },
    deleteFood: async (_: any, { id }: { id: string }) => {
      await Food.findByIdAndDelete(id);
      return { message: 'Food deleted' };
    },
    updateFoodOutOfStock: async (_: any, { id, isAvailable }: { id: string; isAvailable: boolean }) => {
      return await Food.findByIdAndUpdate(id, { $set: { isOutOfStock: !isAvailable } }, { new: true }).populate(['restaurant', 'category']);
    },
    createAddress: async () => { throw new Error('Not implemented'); },
    editAddress: async () => { throw new Error('Not implemented'); },
    deleteAddress: async () => { throw new Error('Not implemented'); },
    selectAddress: async () => { throw new Error('Not implemented'); },
    addFavouriteRestaurant: async () => { throw new Error('Not implemented'); },
    createCategory: async (_: any, { categoryInput }: any) => {
      return await Category.create(categoryInput);
    },
    editCategory: async (_: any, { categoryInput }: any) => {
      const { _id, ...updates } = categoryInput;
      return await Category.findByIdAndUpdate(_id, { $set: updates }, { new: true });
    },
    deleteCategory: async (_: any, { id }: { id: string }) => {
      await Category.findByIdAndDelete(id);
      return { message: 'Category deleted' };
    },
    createSubCategories: async (_: any, { subCategories }: any) => {
      return await SubCategory.insertMany(subCategories);
    },
    deleteSubCategory: async (_: any, { _id }: { _id: string }) => {
      await SubCategory.findByIdAndDelete(_id);
      return { message: 'Subcategory deleted' };
    },
    createAddons: async () => { throw new Error('Not implemented'); },
    editAddons: async () => { throw new Error('Not implemented'); },
    deleteAddons: async () => { throw new Error('Not implemented'); },
    createCoupon: async () => { throw new Error('Not implemented'); },
    editCoupon: async () => { throw new Error('Not implemented'); },
    deleteCoupon: async () => { throw new Error('Not implemented'); },
    applyCoupon: async () => { throw new Error('Not implemented'); },
    createZone: async () => { throw new Error('Not implemented'); },
    editZone: async () => { throw new Error('Not implemented'); },
    deleteZone: async () => { throw new Error('Not implemented'); },
    createRider: async () => { throw new Error('Not implemented'); },
    editRider: async () => { throw new Error('Not implemented'); },
    deleteRider: async () => { throw new Error('Not implemented'); },
    toggleAvailablity: async () => { throw new Error('Not implemented'); },
    forgotPassword: async () => { throw new Error('Not implemented'); },
    resetPassword: async () => { throw new Error('Not implemented'); },
  },

  Subscription: {
    ...orderResolvers.Subscription,
    orderStatusChanged: {
      subscribe: () => { throw new Error('Not implemented'); },
      resolve: (payload: any) => payload,
    },
  },

  Restaurant: {
    ...restaurantResolvers.Restaurant,
    orderId: (p: any) => p.orderId || p._id?.toString(),
    phone: (p: any) => p.phone || null,
    deliveryInfo: (p: any) => ({ minDeliveryFee: p.deliveryInfo?.minDeliveryFee ?? p.deliveryFee, deliveryDistance: p.deliveryInfo?.deliveryDistance ?? null, deliveryFee: p.deliveryInfo?.deliveryFee ?? p.deliveryFee }),
    tax: (p: any) => p.tax ?? p.salesTax ?? 0,
    username: (p: any) => p.username || null,
    password: (p: any) => p.password || null,
    stripeDetailsSubmitted: (p: any) => p.stripeDetailsSubmitted || false,
    shopType: (p: any) => p.shopType || null,
    cuisines: (p: any) => p.cuisines || [],
    bussinessDetails: (p: any) => p.bussinessDetails || null,
    currentWalletAmount: (p: any) => p.currentWalletAmount ?? p.wallet ?? 0,
    totalWalletAmount: (p: any) => p.totalWalletAmount ?? p.wallet ?? 0,
    withdrawnWalletAmount: (p: any) => p.withdrawnWalletAmount ?? 0,
  },
};
