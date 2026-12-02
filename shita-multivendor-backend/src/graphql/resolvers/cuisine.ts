import { AuthContext, requireAdmin } from '../../middleware/auth';
import { Cuisine } from '../../models/Cuisine';

export const cuisineResolvers = {
  Query: {
    cuisines: async (_: any, __: any, context: AuthContext) => {
      requireAdmin(context);
      return await Cuisine.find().sort({ createdAt: -1 });
    },
  },
  Mutation: {
    createCuisine: async (_: any, { cuisineInput }: any, context: AuthContext) => {
      requireAdmin(context);
      const cuisine = await Cuisine.create({
        name: cuisineInput?.name,
        description: cuisineInput?.description,
        image: cuisineInput?.image,
        shopType: cuisineInput?.shopType,
      });
      return cuisine;
    },
    editCuisine: async (_: any, { cuisineInput }: any, context: AuthContext) => {
      requireAdmin(context);
      const updated = await Cuisine.findByIdAndUpdate(
        cuisineInput?._id,
        {
          name: cuisineInput?.name,
          description: cuisineInput?.description,
          image: cuisineInput?.image,
          shopType: cuisineInput?.shopType,
        },
        { new: true }
      );
      return updated;
    },
    deleteCuisine: async (_: any, { id }: any, context: AuthContext) => {
      requireAdmin(context);
      await Cuisine.findByIdAndDelete(id);
      return true;
    },
  },
};
