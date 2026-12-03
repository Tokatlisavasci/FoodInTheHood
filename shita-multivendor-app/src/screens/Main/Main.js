/* eslint-disable react/display-name */
import React, { useRef, useContext, useLayoutEffect, useState, useEffect, useCallback, useMemo } from 'react'
import { View, SafeAreaView, TouchableOpacity, StatusBar, Platform, ScrollView, FlatList, Image, RefreshControl, ActivityIndicator, Animated } from 'react-native'
import { AntDesign, SimpleLineIcons, MaterialCommunityIcons, Ionicons } from '@expo/vector-icons'
import { useMutation, useQuery, gql } from '@apollo/client'
import { useLocation } from '../../ui/hooks'
import UserContext from '../../context/User'
import { getBanners, getCuisines, restaurantListPreview } from '../../apollo/queries'
import { selectAddress } from '../../apollo/mutations'
import { scale } from '../../utils/scaling'
import styles from './styles'
import { useNavigation, useFocusEffect } from '@react-navigation/native'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import navigationOptions from './navigationOptions'
import TextDefault from '../../components/Text/TextDefault/TextDefault'
import { LocationContext } from '../../context/Location'
import analytics from '../../utils/analytics'
import { useTranslation } from 'react-i18next'
import MainRestaurantCard from '../../components/Main/MainRestaurantCard/MainRestaurantCard'
import { TopBrands } from '../../components/Main/TopBrands'
import CustomHomeIcon from '../../assets/SVG/imageComponents/CustomHomeIcon'
import CustomOtherIcon from '../../assets/SVG/imageComponents/CustomOtherIcon'
import CustomWorkIcon from '../../assets/SVG/imageComponents/CustomWorkIcon'
import useHomeRestaurants from '../../ui/hooks/useRestaurantOrderInfo'
import ErrorView from '../../components/ErrorView/ErrorView'
import ActiveOrders from '../../components/Main/ActiveOrders/ActiveOrders'
import MainLoadingUI from '../../components/Main/LoadingUI/MainLoadingUI'
import TopBrandsLoadingUI from '../../components/Main/LoadingUI/TopBrandsLoadingUI'
import Banner from '../../components/Main/Banner/Banner'
import Spinner from '../../components/Spinner/Spinner'
import CustomApartmentIcon from '../../assets/SVG/imageComponents/CustomApartmentIcon'
import MainModalize from '../../components/Main/Modalize/MainModalize'
import CollectionCard from '../../components/CollectionCard/CollectionCard'
import { sortRestaurantsByOpenStatus } from '../../utils/customFunctions'
import { IMAGE_LINK } from '../../utils/constants'
import useGeocoding from '../../ui/hooks/useGeocoding'
import ForceUpdate from '../../components/Update/ForceUpdate'

import useNetworkStatus from '../../utils/useNetworkStatus'
import ModalDropdown from '../../components/Picker/ModalDropdown'
import { useRestaurantQueries } from '../../ui/hooks/useRestaurantQueries'

const RESTAURANTS = gql`
  ${restaurantListPreview}
`
const SELECT_ADDRESS = gql`
  ${selectAddress}
`
const GET_BANNERS = gql`
  ${getBanners}
`
const GET_CUISINES = gql`
  ${getCuisines}
`

const topCategories = [
  { id: 'grocery', name: 'Grocery', icon: 'weather-night' },
  { id: 'holidays', name: 'Holidays', icon: 'gift' },
  { id: 'hockey', name: 'Hockey Hub', icon: 'trophy' },
  { id: 'convenience', name: 'Convenience', icon: 'storefront' },
  { id: 'gifts', name: 'Gifts', icon: 'gift-outline' }
]

const foodCategories = [
  { name: 'Fast Food', icon: 'food' },
  { name: 'Breakfast', icon: 'coffee' },
  { name: 'Pizza', icon: 'pizza' },
  { name: 'Coffee', icon: 'coffee-outline' },
  { name: 'Deals', icon: 'tag-outline' },
  { name: 'Burgers', icon: 'hamburger' },
  { name: 'Chicken', icon: 'food-drumstick' },
  { name: 'Sandwiches', icon: 'food-outline' }
]

const cuisineEmojiMap = {
  chinese: '🥡',
  italian: '🍝',
  mexican: '🌮',
  japanese: '🍣',
  salads: '🥗',
  salad: '🥗',
  pizza: '🍕',
  burgers: '🍔',
  burger: '🍔',
  chicken: '🍗',
  breakfast: '🥞',
  coffee: '☕',
  fastfood: '🍟',
  'fast food': '🍟',
  sandwiches: '🥪',
  sandwich: '🥪',
  deals: '🏷️',
  produce: '🥬',
  dairy: '🥛',
  bakery: '🍞',
  beverages: '🥤',
  snacks: '🍿'
}
const cuisineEmoji = (name) => {
  const key = (name || '').toLowerCase().trim()
  return cuisineEmojiMap[key] || cuisineEmojiMap[key.replace(/\s+/g, '')] || '🍽️'
}

function Main(props) {
  const Analytics = analytics()

  const { t, i18n } = useTranslation()
  const [busy, setBusy] = useState(false)
  const { isLoggedIn, profile, cart } = useContext(UserContext)
  const cartCount = (cart || []).reduce((a, b) => a + (b?.quantity || 0), 0)
  const cartTotal = (cart || []).reduce((a, b) => a + (b?.quantity || 0) * (b?.variation?.price || 0), 0)
  const { location, setLocation } = useContext(LocationContext)
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const scrollY = useRef(new Animated.Value(0)).current
  const darkOpacity = scrollY.interpolate({ inputRange: [200, 340], outputRange: [1, 0], extrapolate: 'clamp' })
  const lightOpacity = scrollY.interpolate({ inputRange: [220, 340], outputRange: [0, 1], extrapolate: 'clamp' })
  const modalRef = useRef(null)
  const navigation = useNavigation()
  const themeContext = useContext(ThemeContext)
  const currentTheme = {
    isRTL: i18n.dir() === 'rtl',
    ...theme[themeContext.ThemeValue]
  }
  const { getCurrentLocation } = useLocation()
  const { getAddress } = useGeocoding()
  const { isConnected: connect, setIsConnected: setConnect } = useNetworkStatus()

  const locationData = location
  const [hasActiveOrders, setHasActiveOrders] = useState(false)
  const [loadingTimedOut, setLoadingTimedOut] = useState(false)
  const [citiesModalVisible, setCitiesModalVisible] = useState(false)
  const {
    data,
    loading,
    error,
    refetch: refetchRestaurants
  } = useQuery(RESTAURANTS, {
    variables: {
      longitude: location?.longitude || null,
      latitude: location?.latitude || null,
      shopType: null
    },
    fetchPolicy: 'network-only'
  })

  let filteredCuisines
  const { data: banners, refetch: refetchBanners } = useQuery(GET_BANNERS, {
    fetchPolicy: 'network-only'
  })
  const { data: allCuisines } = useQuery(GET_CUISINES)

  const fallbackCuisines = {
    cuisines: [
      { _id: 'fc1', name: 'Chinese', image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=600&h=400&fit=crop', shopType: 'restaurant' },
      { _id: 'fc2', name: 'Italian', image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600&h=400&fit=crop', shopType: 'restaurant' },
      { _id: 'fc3', name: 'Mexican', image: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=600&h=400&fit=crop', shopType: 'restaurant' },
      { _id: 'fc4', name: 'Japanese', image: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=600&h=400&fit=crop', shopType: 'restaurant' },
      { _id: 'fc5', name: 'Salads', image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600&h=400&fit=crop', shopType: 'restaurant' },
      { _id: 'fg1', name: 'Produce', image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=600&h=400&fit=crop', shopType: 'grocery' },
      { _id: 'fg2', name: 'Dairy', image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&h=400&fit=crop', shopType: 'grocery' },
      { _id: 'fg3', name: 'Bakery', image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&h=400&fit=crop', shopType: 'grocery' },
      { _id: 'fg4', name: 'Beverages', image: 'https://images.unsplash.com/photo-1544145945-f90425340c7e?w=600&h=400&fit=crop', shopType: 'grocery' },
      { _id: 'fg5', name: 'Snacks', image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?w=600&h=400&fit=crop', shopType: 'grocery' }
    ]
  }
  const effectiveCuisines = allCuisines?.cuisines?.length ? allCuisines : fallbackCuisines

  const cus = new Set()
  const { orderLoading, orderError, orderData } = useHomeRestaurants()

  function onError(error) {
    console.log(error)
  }
  const [mutate] = useMutation(SELECT_ADDRESS, {
    onError
  })
  const recentOrderRestaurantsVar = orderData?.recentOrderRestaurants
  const mostOrderedRestaurantsVar = orderData?.mostOrderedRestaurants

  const { restaurantData: mostOrderedGroceryStores, loading: mostOrderedGroceryLoading, error: mostOrderedGroceryError } = useRestaurantQueries('topPicks', location, 'grocery')

  const { restaurantData: nearByGroceryStores, loading: nearByGroceryStoresLoading, error: nearByGroceryStoresError } = useRestaurantQueries('grocery', location, 'grocery')
  const { restaurantData: restaurantorders } = useRestaurantQueries('restaurant', location, 'restaurant')

  const handleActiveOrdersChange = (activeOrdersExist) => {
    setHasActiveOrders(activeOrdersExist)
  }
  const handleRefresh = async () => {
    setIsRefreshing(true)
    const { data: newBanners } = await refetchBanners()
    const { data: newRestaurants } = await refetchRestaurants()
    setIsRefreshing(false)
  }
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'android') {
        StatusBar.setBackgroundColor(currentTheme.newheaderColor)
      }
      StatusBar.setBarStyle('dark-content')
    }, [currentTheme])
  )
    useEffect(() => {
    async function Track() {
      await Analytics.track(Analytics.events.NAVIGATE_TO_MAIN)
    }
    Track()
  }, [])

  // Avoid hanging spinner forever when backend is unreachable
  useEffect(() => {
    if (!loading) { setLoadingTimedOut(false); return }
    const timer = setTimeout(() => setLoadingTimedOut(true), 8000)
    return () => clearTimeout(timer)
  }, [loading])
  useEffect(() => {
    const id = scrollY.addListener(({ value }) => {
      setScrolled((prev) => {
        const next = value > 60
        return prev === next ? prev : next
      })
    })
    return () => scrollY.removeListener(id)
  }, [scrollY])
  useLayoutEffect(() => {
    navigation.setOptions({ headerShown: false })
  }, [navigation])

  const onOpen = () => {
    const modal = modalRef.current
    if (modal) {
      modal.open()
    }
  }

  const addressIcons = {
    House: CustomHomeIcon,
    Office: CustomWorkIcon,
    Apartment: CustomApartmentIcon,
    Other: CustomOtherIcon
  }

  const setAddressLocation = async (address) => {
    setLocation({
      _id: address._id,
      label: address.label,
      latitude: Number(address.location.coordinates[1]),
      longitude: Number(address.location.coordinates[0]),
      deliveryAddress: address.deliveryAddress,
      details: address.details
    })
    mutate({ variables: { id: address._id } })
    modalRef.current.close()
  }

  const setCurrentLocation = async () => {
    console.log('Fetching current location...')
    setBusy(true)

    const { error, coords } = await getCurrentLocation()
    console.log('getCurrentLocation result:', { error, coords })
    console.log('coords', coords)
    if (!coords || !coords.latitude || !coords.longitude) {
      console.error('Invalid coordinates:', coords)
      setBusy(false)
      return
    }
    console.log('coords', coords.latitude)
    console.log('coords', coords.longitude)

    try {
      // Fetch the address using the geocoding hook
      const { formattedAddress, city } = await getAddress(coords.latitude, coords.longitude)

      console.log('Formatted address:', formattedAddress)
      console.log('City:', city)

      let address = formattedAddress || 'Unknown Address'

      if (address.length > 21) {
        address = address.substring(0, 21) + '...'
      }

      if (error) {
        navigation.navigate('SelectLocation')
      } else {
        modalRef.current?.close()
        setLocation({
          label: 'currentLocation',
          latitude: coords.latitude,
          longitude: coords.longitude,
          deliveryAddress: address
        })
        setBusy(false)
      }
    } catch (fetchError) {
      console.error('Error fetching address using Google Maps API:', fetchError.message)
    }
  }

  const handleMarkerPress = async (coordinates) => {
    setCitiesModalVisible(false)
    // setIsCheckingZone(true)
    const response = await getAddress(coordinates.latitude, coordinates.longitude)
    setLocation({
      label: 'Location',
      deliveryAddress: response.formattedAddress,
      latitude: coordinates.latitude,
      longitude: coordinates.longitude,
      city: response.city
    })
    setTimeout(() => {
      // setIsCheckingZone(false)
      reloadScreen()
      // navigation.navigate('Main')
    }, 100)
  }

  // Function to reload screen
  const reloadScreen = () => {
    navigation.navigate('Discovery', {
      refresh: Date.now()
    })
  }

  const modalHeader = () => (
    <View style={[styles().addNewAddressbtn]}>
      <View style={styles(currentTheme).addressContainer}>
        <TouchableOpacity style={[styles(currentTheme).addButton]} activeOpacity={0.7} onPress={setCurrentLocation} disabled={busy}>
          <View style={styles(currentTheme).addressSubContainer}>
            {busy ? (
              <Spinner size='small' />
            ) : (
              <>
                <SimpleLineIcons name='target' size={scale(18)} color={currentTheme.black} />
                <View style={styles().mL5p} />
                <TextDefault bold textColor={currentTheme.black}>
                  {t('currentLocation')}
                </TextDefault>
              </>
            )}
          </View>
        </TouchableOpacity>
      </View>
    </View>
  )

  const modalFooter = () => (
    <View style={[styles().addNewAddressbtn]}>
      <View style={[styles(currentTheme).addressContainer]}>
        <TouchableOpacity
          activeOpacity={0.5}
          style={styles(currentTheme).addButton}
          onPress={() => {
            if (isLoggedIn) {
              navigation.navigate('AddNewAddress', {
                prevScreen: 'Main',
                ...locationData
              })
            } else {
              const modal = modalRef.current
              modal?.close()
              props?.navigation.navigate({
                name: 'CreateAccount'
              })
            }
          }}
        >
          <View style={styles(currentTheme).addressSubContainer}>
            <AntDesign name='pluscircleo' size={scale(20)} color={currentTheme.black} />
            <View style={styles().mL5p} textColor={currentTheme.black} />
            <TextDefault bold textColor={currentTheme.black}>
              {t('addAddress')}
            </TextDefault>
          </View>
        </TouchableOpacity>
      </View>
      <View style={styles().addressTick}></View>
    </View>
  )

    // const filterCusinies = () => {
  //   if (data !== undefined) {
  //     const cuisineShopTypeMap = new Map()

  //     for (let restaurant of data?.nearByRestaurantsPreview?.restaurants) {
  //       for (let cuisine of restaurant.cuisines) {
  //         const key = `${cuisine.name}-${restaurant.shopType}`
  //         if (!cuisineShopTypeMap.has(key)) {
  //           cuisineShopTypeMap.set(key, {
  //             ...cuisine,
  //             shopType: restaurant.shopType
  //           })
  //         }
  //       }
  //     }

  //     return Array.from(cuisineShopTypeMap.values())
  //   }
  //   return []
  // }

  const useCuisinesData = (shopType, allCuisines) => {
    const cuisinesData = useMemo(() => {
      if (!allCuisines?.cuisines) return []

      if (shopType === 'restaurant') {
        return allCuisines.cuisines.filter((cuisine) => cuisine?.shopType?.toLowerCase() === 'restaurant')
      } else if (shopType === 'grocery') {
        return allCuisines.cuisines.filter((cuisine) => cuisine?.shopType?.toLowerCase() === 'grocery')
      } else {
        return allCuisines.cuisines
      }
    }, [shopType, allCuisines])

    return cuisinesData
  }

    const restaurantCuisines = useCuisinesData('restaurant', effectiveCuisines)
  const groceryCuisines = useCuisinesData('grocery', effectiveCuisines)

  if (error) return <ErrorView refetchFunctions={[refetchRestaurants, refetchBanners]} />

  return (
    <>
      {!connect ? (
        <ErrorView refetchFunctions={[refetchRestaurants, refetchBanners]} />
      ) : (
                <SafeAreaView edges={['bottom', 'left', 'right']} style={styles().flex}>
                      <View style={[styles().flex, { backgroundColor: '#FFFFFF' }]}>
            <Animated.View style={{ position: 'absolute', top: 0, left: 0, right: 0, zIndex: 20, backgroundColor: '#FFFFFF', paddingHorizontal: scale(12), paddingVertical: scale(8), borderBottomWidth: 1, borderBottomColor: '#E5E7EB', opacity: lightOpacity, pointerEvents: scrolled ? 'auto' : 'none' }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: scale(10) }}>
                  {topCategories.map((c) => (
                    <TouchableOpacity key={c.id} activeOpacity={0.7} style={{ alignItems: 'center', width: scale(64) }}>
                      <View style={{ width: scale(44), height: scale(44), borderRadius: scale(22), backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' }}>
                        <MaterialCommunityIcons name={c.icon} size={scale(20)} color='#191919' />
                      </View>
                      <TextDefault style={{ marginTop: scale(2), fontSize: scale(10), color: '#191919' }} numberOfLines={1} center>
                        {c.name}
                      </TextDefault>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </Animated.View>
            <View style={styles().flex}>
              {/* DoorDash-style header: location left, profile/notifications/cart right */}
              <Animated.View style={{ opacity: darkOpacity }}>
              <View style={[styles(currentTheme).ddHeader, { backgroundColor: '#1A1A2E' }]}>
                <TouchableOpacity activeOpacity={0.7} onPress={() => modalRef?.current?.open()} style={styles(currentTheme).ddAddressRow}>
                  <TextDefault textColor='#FFFFFF' bolder H4 numberOfLines={1}>
                    {location?.deliveryAddress || '1 York Crt'}
                  </TextDefault>
                  <AntDesign name='down' size={scale(12)} color='#FFFFFF' style={{ marginLeft: scale(4) }} />
                </TouchableOpacity>
                <View style={styles(currentTheme).ddHeaderIcons}>
                  <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={{ marginRight: scale(12) }}>
                    <AntDesign name='user' size={scale(22)} color='#FFFFFF' />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => {}} style={{ marginRight: scale(12), position: 'relative' }}>
                    <AntDesign name='notification' size={scale(22)} color='#FFFFFF' />
                    <View style={{ position: 'absolute', top: -2, right: -2, width: scale(8), height: scale(8), borderRadius: scale(4), backgroundColor: '#FFFFFF' }} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => navigation.navigate('Cart')} style={{ position: 'relative' }}>
                    <AntDesign name='shoppingcart' size={scale(22)} color='#FFFFFF' />
                    {cartCount > 0 && (
                      <View style={styles(currentTheme).ddCartBadge}>
                        <TextDefault textColor='#FFFFFF' bold style={{ fontSize: scale(10) }}>{cartCount}</TextDefault>
                      </View>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
              </Animated.View>
              <View style={styles().mainContentContainer}>
                <View style={[styles().flex, styles().subContainer]}>
                                    {loading && !loadingTimedOut ? (
                    <View style={{ width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 }}>
                      <ActivityIndicator size='large' color={currentTheme.spinnerColor} />
                    </View>
                  ) : loadingTimedOut ? (
                    <View style={{ width: '100%', height: '100%', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 }}>
                      <TextDefault bold H4 style={{ textAlign: 'center', marginBottom: 10 }}>Could not load restaurants.</TextDefault>
                      <TouchableOpacity style={{ backgroundColor: currentTheme.main, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 24 }} onPress={handleRefresh}>
                        <TextDefault textColor='#FFFFFF' bold>Retry</TextDefault>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <Animated.ScrollView showsVerticalScrollIndicator={false} showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: scale(120) }} refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} />} onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: false })} scrollEventThrottle={16}>
                      {/* Top category nav row: Grocery, Holidays, Hockey Hub, Convenience, Gifts */}
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: scale(12), paddingVertical: scale(8), gap: scale(10) }}>
                        {topCategories.map((c) => (
                          <TouchableOpacity key={c.id} activeOpacity={0.7} style={{ alignItems: 'center', width: scale(72) }}>
                            <View style={{ width: scale(56), height: scale(56), borderRadius: scale(28), backgroundColor: 'transparent', borderWidth: 1, borderColor: 'rgba(255,255,255,0.4)', justifyContent: 'center', alignItems: 'center' }}>
                              <MaterialCommunityIcons name={c.icon} size={scale(24)} color='#FFFFFF' />
                            </View>
                            <TextDefault style={{ marginTop: scale(4), fontSize: scale(11), color: '#FFFFFF' }} numberOfLines={1} center>
                              {c.name}
                            </TextDefault>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                      {/* DashPass hero banner (dark) */}
                      <View style={{ marginHorizontal: 0, marginVertical: scale(8), borderRadius: 0, overflow: 'hidden', backgroundColor: '#1A1A2E', padding: scale(16), alignItems: 'center' }}>
                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(6) }}>
                          <View style={{ width: scale(22), height: scale(22), borderRadius: scale(4), backgroundColor: '#FFFFFF', justifyContent: 'center', alignItems: 'center' }}>
                            <TextDefault bold style={{ fontSize: scale(12), color: '#1E1B4B' }}>D</TextDefault>
                          </View>
                          <TextDefault bold style={{ fontSize: scale(16), color: '#FFFFFF', letterSpacing: 1 }}>DASHPASS</TextDefault>
                        </View>
                        <TextDefault bolder style={{ marginTop: scale(12), fontSize: scale(26), color: '#FFFFFF', textAlign: 'center' }}>UNWRAP A DAILY</TextDefault>
                        <TextDefault bolder style={{ fontSize: scale(26), textAlign: 'center' }}>
                          <TextDefault bolder style={{ fontSize: scale(26), color: '#C4B5FD' }}>SURPRISE DEC 1-6</TextDefault>
                        </TextDefault>
                        <TextDefault style={{ marginTop: scale(6), fontSize: scale(11), color: '#FFFFFF' }}>Terms apply.</TextDefault>
                        <TextDefault bolder style={{ marginTop: scale(8), fontSize: scale(15), color: '#FFFFFF' }}>Six days of holiday magic</TextDefault>
                        <TextDefault style={{ marginTop: scale(2), fontSize: scale(13), color: '#FFFFFF' }}>Celebrate the season with Dashpass</TextDefault>
                        <TouchableOpacity style={{ marginTop: scale(12), backgroundColor: '#FFFFFF', borderRadius: 24, paddingHorizontal: scale(22), paddingVertical: scale(10) }}>
                          <TextDefault bold style={{ color: '#1E1B4B' }}>Get DashPass</TextDefault>
                        </TouchableOpacity>
                      </View>
                      {/* White rounded content container */}
                      <View style={{ backgroundColor: '#FFFFFF', borderTopLeftRadius: scale(24), borderTopRightRadius: scale(24), marginTop: scale(12), paddingTop: scale(18), paddingBottom: scale(20) }}>
                      {/* Greeting */}
                      <View style={{ paddingHorizontal: scale(16) }}>
                        <TextDefault bolder style={{ fontSize: scale(22), color: '#191919' }}>
                          {'Hey there, ' + (profile?.name || 'Muzaffer')}
                        </TextDefault>
                      </View>
                      {/* Category chips row 1 */}
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: scale(16), paddingTop: scale(12), gap: scale(8) }}>
                        {[
                          { name: 'Fast Food', emoji: '🍟' },
                          { name: 'Breakfast', emoji: '🍳' },
                          { name: 'Pizza', emoji: '🍕' },
                          { name: 'Coffee', emoji: '☕' }
                        ].map((c) => (
                          <TouchableOpacity key={c.name} activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 24, paddingHorizontal: scale(14), paddingVertical: scale(8), gap: scale(6) }}>
                            <TextDefault style={{ fontSize: scale(14) }}>{c.emoji}</TextDefault>
                            <TextDefault style={{ fontSize: scale(13), color: '#191919', fontWeight: '600' }}>{c.name}</TextDefault>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                      {/* Category chips row 2 */}
                      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: scale(16), paddingTop: scale(8), gap: scale(8) }}>
                        {[
                          { name: 'Deals', emoji: '🏷️' },
                          { name: 'Burgers', emoji: '🍔' },
                          { name: 'Chicken', emoji: '🍗' },
                          { name: 'Sandwiches', emoji: '🥪' }
                        ].map((c) => (
                          <TouchableOpacity key={c.name} activeOpacity={0.7} style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 24, paddingHorizontal: scale(14), paddingVertical: scale(8), gap: scale(6) }}>
                            <TextDefault style={{ fontSize: scale(14) }}>{c.emoji}</TextDefault>
                            <TextDefault style={{ fontSize: scale(13), color: '#191919', fontWeight: '600' }}>{c.name}</TextDefault>
                          </TouchableOpacity>
                        ))}
                      </ScrollView>
                      {/* Fastest near you section */}
                      <View style={{ paddingHorizontal: scale(16), marginTop: scale(12), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <TextDefault bolder H4 style={{ color: '#191919' }}>Fastest near you</TextDefault>
                        <View style={{ width: scale(32), height: scale(32), borderRadius: scale(16), backgroundColor: '#F3F4F6', justifyContent: 'center', alignItems: 'center' }}>
                          <AntDesign name='right' size={scale(14)} color='#191919' />
                        </View>
                      </View>
                      <View style={{ marginHorizontal: scale(16), marginTop: scale(8), backgroundColor: '#FFFFFF', borderRadius: scale(12), padding: scale(12), borderWidth: 1, borderColor: '#FECACA' }}>
                        <TextDefault bold style={{ fontSize: scale(13), color: '#EB1700' }}>
                          {profile?.name || 'Muzaffer'}, enjoy CA$0 delivery fee on your first order
                        </TextDefault>
                      </View>
                      <Banner banners={banners?.banners} />
                      <View style={{ gap: 16 }}>
                        <View>{isLoggedIn && recentOrderRestaurantsVar && recentOrderRestaurantsVar.length > 0 && <>{orderLoading || isRefreshing ? <MainLoadingUI /> : <MainRestaurantCard orders={sortRestaurantsByOpenStatus(recentOrderRestaurantsVar || [])} loading={orderLoading} error={orderError} title={'Order it again'} queryType='orderAgain' />}</>}</View>

                        <View>{orderLoading || isRefreshing ? <MainLoadingUI /> : <MainRestaurantCard orders={sortRestaurantsByOpenStatus(mostOrderedRestaurantsVar || [])} loading={orderLoading} error={orderError} title={t('Popular right now')} queryType='topPicks' icon='trending' />}</View>
                        <View style={{ padding: 15, gap: scale(8) }}>
                          <TextDefault bolder H4 isRTL>
                            {t('I feel like eating...')}
                          </TextDefault>
                          <FlatList
                            data={restaurantCuisines ?? []}
                            renderItem={({ item }) => {
                              return (
                                <CollectionCard
                                  onPress={() => {
                                    navigation.navigate('Menu', {
                                      collection: item.name,
                                      selectedType: 'grocery',
                                      queryType: 'grocery',
                                      shopType: 'grocery'
                                    })
                                  }}
                                  image={item?.image ? item?.image : IMAGE_LINK}
                                  name={item.name}
                                />
                              )
                            }}
                            keyExtractor={(item, index) => item?._id || `${item?.name}-restaurant-${index}`}
                            contentContainerStyle={{
                              flexGrow: 1,
                              gap: 8,
                              paddingBottom: 5
                            }}
                            showsVerticalScrollIndicator={false}
                            showsHorizontalScrollIndicator={false}
                            horizontal={true}
                            inverted={currentTheme?.isRTL ? true : false}
                            maintainVisibleContentPosition={{
                              minIndexForVisible: 0
                            }}
                          />
                        </View>
                        <View>{loading || isRefreshing ? <MainLoadingUI /> : <MainRestaurantCard shopType='restaurant' orders={sortRestaurantsByOpenStatus(data?.nearByRestaurantsPreview?.restaurants || restaurantorders || [])} loading={loading} error={error} title={t('Restaurants near you')} queryType='restaurant' icon='restaurant' />}</View>
                        <View style={{ padding: 15, gap: scale(8) }}>
                          <TextDefault bolder H4 isRTL>
                            {t('Fresh finds await...')}
                          </TextDefault>
                          <FlatList
                            data={groceryCuisines ?? []}
                            renderItem={({ item }) => {
                              return (
                                <CollectionCard
                                  onPress={() => {
                                                                        navigation.navigate('Menu', {
                                      collection: item.name,
                                      selectedType: 'restaurant',
                                      queryType: 'restaurant',
                                      shopType: 'restaurant'
                                    })
                                  }}
                                  image={item?.image}
                                  name={item.name}
                                />
                              )
                            }}
                            keyExtractor={(item, index) => item?._id || `${item?.name}-grocery-${index}`}
                            contentContainerStyle={{
                              flexGrow: 1,
                              gap: 8,
                              paddingBottom: 5
                            }}
                            showsVerticalScrollIndicator={false}
                            showsHorizontalScrollIndicator={false}
                            horizontal={true}
                            inverted={currentTheme?.isRTL ? true : false}
                          />
                        </View>
                        <View>{loading ? <MainLoadingUI /> : <MainRestaurantCard shopType='grocery' orders={sortRestaurantsByOpenStatus(nearByGroceryStores || [])} loading={nearByGroceryStoresLoading} error={nearByGroceryStoresError} title={t('Grocery List')} queryType='grocery' icon='grocery' selectedType='grocery' />}</View>

                        <View>{orderLoading ? <MainLoadingUI /> : <MainRestaurantCard shopType='grocery' orders={sortRestaurantsByOpenStatus(mostOrderedGroceryStores || [])} loading={mostOrderedGroceryLoading} error={mostOrderedGroceryError} title={t('Top grocery picks')} queryType='topPicks' icon='store' selectedType='grocery' />}</View>
                      </View>
                      <View style={styles(currentTheme, hasActiveOrders).topBrandsMargin}>{orderLoading ? <TopBrandsLoadingUI /> : <TopBrands />}</View>
                      </View>
                    </Animated.ScrollView>
                  )}
                </View>
                <ForceUpdate />
              </View>
            </View>
            <ActiveOrders onActiveOrdersChange={handleActiveOrdersChange} />

                        <MainModalize modalRef={modalRef} currentTheme={currentTheme} isLoggedIn={isLoggedIn} addressIcons={addressIcons} modalHeader={modalHeader} modalFooter={modalFooter} setAddressLocation={setAddressLocation} profile={profile} location={location} />
            <ModalDropdown theme={currentTheme} visible={citiesModalVisible} onItemPress={handleMarkerPress} onClose={() => setCitiesModalVisible(false)} />

                        {/* DoorDash-style floating bar: cart when items, else search */}
            {cartCount > 0 && (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => navigation.navigate('Cart')}
                style={styles(currentTheme).floatingCartBar}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <View style={styles(currentTheme).cartBadge}>
                    <TextDefault textColor='#FFFFFF' bold H5>{cartCount}</TextDefault>
                  </View>
                  <TextDefault textColor='#FFFFFF' bold style={{ marginLeft: scale(8) }}>View Cart</TextDefault>
                </View>
                <TextDefault textColor='#FFFFFF' bold>${cartTotal.toFixed(2)}</TextDefault>
              </TouchableOpacity>
            )}
          </View>
        </SafeAreaView>
      )}
    </>
  )
}

export default Main
