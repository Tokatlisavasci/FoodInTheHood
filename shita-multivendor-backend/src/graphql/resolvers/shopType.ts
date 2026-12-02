import { AuthContext, requireAdmin } from '../../middleware/auth';
import { ShopType } from '../../models/ShopType';

export const shopTypeResolvers = {
  Query: {
    fetchShopTypes: async (_: any, { filter, pagination }: any, context: AuthContext) => {
      requireAdmin(context);
      const page = pagination?.page ?? 1;
      const pageSize = pagination?.pageSize ?? 20;
      const query: any = {};
      if (filter?.name) {
        query.name = { $regex: filter.name, $options: 'i' };
      }
      if (filter?.isActive !== undefined && filter?.isActive !== null) {
        query.isActive = filter.isActive;
      }
      const total = await ShopType.countDocuments(query);
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      const data = await ShopType.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * pageSize)
        .limit(pageSize);
      return {
        data,
        total,
        page,
        pageSize,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      };
    },
    fetchShopTypeByUnique: async (_: any, { dto }: any, context: AuthContext) => {
      requireAdmin(context);
      if (dto?._id) {
        return await ShopType.findById(dto._id);
      }
      if (dto?.name) {
        return await ShopType.findOne({ name: dto.name });
      }
      return null;
    },
  },
  Mutation: {
    createShopType: async (_: any, { dto }: any, context: AuthContext) => {
      requireAdmin(context);
      const shopType = await ShopType.create({
        name: dto?.name,
        image: dto?.image,
        isActive: dto?.isActive ?? true,
      });
      return shopType;
    },
    updateShopType: async (_: any, { dto }: any, context: AuthContext) => {
      requireAdmin(context);
      const updated = await ShopType.findByIdAndUpdate(
        dto?._id,
        {
          name: dto?.name,
          image: dto?.image,
          isActive: dto?.isActive,
        },
        { new: true }
      );
      return updated;
    },
    deleteShopType: async (_: any, { id }: any, context: AuthContext) => {
      requireAdmin(context);
      const deleted = await ShopType.findByIdAndDelete(id);
      return deleted;
    },
  },
};
