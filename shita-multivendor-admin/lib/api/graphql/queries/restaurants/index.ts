import { gql } from '@apollo/client';

export const GET_RESTAURANTS_L = gql`
  query restaurants {
    restaurants {
      _id
    }
  }
`;

export const GET_RESTAURANTS_DROPDOWN = gql`
  query restaurants {
    restaurants {
      _id
      name
    }
  }
`;

//commission rate pagination query
//apply pagination on this query
//search
// shopType
// totalCount
// currentPage
// totalPages
export const GET_COMMISSION_RATES_PAGINATED = gql`
  query CommissionRate($page: Int, $limit: Int) {
    commissionRate(page: $page, limit: $limit) {
      restaurant {
        _id
        unique_restaurant_id
        orderId
        orderPrefix
        name
        commissionRate
      }
      currentPage
      totalPages
      nextPage
      prevPage
    }
  }
`;

//apply pagination on this query
export const GET_RESTAURANTS = gql`
  query restaurants {
    restaurants {
      _id
      name
      image
      orderPrefix
      slug
      address
      deliveryTime
      minimumOrder
      isActive
      commissionRate
      salesTax
      owner {
        _id
        email
        isActive
      }
    }
  }
`;

export const GET_RESTAURANTS_PAGINATED = gql`
  query restaurants($page: Int, $limit: Int, $search: String) {
    restaurants(page: $page, limit: $limit, search: $search) {
      restaurants {
        _id
        name
        image
        orderPrefix
        slug
        address
        deliveryTime
        minimumOrder
        isActive
        commissionRate
        salesTax
        owner {
          _id
          email
          isActive
        }
      }
      totalCount
      currentPage
      totalPages
    }
  }
`;


export const GET_CLONED_RESTAURANTS = gql`
  query getClonedRestaurants {
    getClonedRestaurants {
      unique_restaurant_id
      _id
      name
      image
      username
      orderPrefix
      slug
      address
      deliveryTime
      minimumOrder
      isActive
      commissionRate
      username
      tax
      owner {
        _id
        email
        isActive
      }
      shopType
    }
  }
`;

export const GET_RESTAURANTS_BY_OWNER = gql`
  query RestaurantByOwner($id: ID!) {
    restaurantByOwner(id: $id) {
      _id
      email
      userType
      restaurants {
        _id
        orderPrefix
        name
        slug
        image
        address
        isActive
        deliveryTime
        minimumOrder
        location {
          coordinates
        }
        openingTimes {
          day
          times {
            startTime
            endTime
          }
        }
      }
    }
  }
`;

export const GET_RESTAURANT_DELIVERY_ZONE_INFO = gql`
  query RestaurantDeliveryZoneInfo($id: ID!) {
    getRestaurantDeliveryZoneInfo(id: $id) {
      boundType
      deliveryBounds {
        coordinates
      }
      location {
        coordinates
      }

      circleBounds {
        radius
      }

      address
      city
      postCode
    }
  }
`;

export const GET_RESTAURANT_PROFILE = gql`
  query Restaurant($id: ID!) {
    restaurant(id: $id) {
      _id
      orderId
      orderPrefix
      slug
      name
      image
      phone
      logo
      address
      location {
        coordinates
      }
      deliveryBounds {
        coordinates
      }
      deliveryInfo {
        minDeliveryFee
        deliveryDistance
        deliveryFee
      }
      username
      password
      deliveryTime
      minimumOrder
      tax
      isAvailable
      stripeDetailsSubmitted
      openingTimes {
        day
        times {
          startTime
          endTime
        }
      }
      owner {
        _id
        email
      }
      shopType
      cuisines

      bussinessDetails {
        bankName
        accountName
        accountCode
        accountNumber
        bussinessRegNo
        companyRegNo
        taxRate
      }

      currentWalletAmount
      totalWalletAmount
      withdrawnWalletAmount
    }
  }
`;



export const GET_CLONED_RESTAURANTS_PAGINATED = gql`
  query restaurants(
    $page: Int
    $limit: Int
    $search: String
  ) {
    restaurants(page: $page, limit: $limit, search: $search) {
      restaurants {
        _id
        name
        image
        orderPrefix
        slug
        address
        deliveryTime
        minimumOrder
        isActive
        commissionRate
        salesTax
        owner {
          _id
          email
          isActive
        }
      }
      totalCount
      currentPage
      totalPages
    }
  }
`;
