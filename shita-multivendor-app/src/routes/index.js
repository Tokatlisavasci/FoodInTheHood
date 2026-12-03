import React, { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { NavigationContainer } from '@react-navigation/native'
import { CardStyleInterpolators, createStackNavigator } from '@react-navigation/stack'
import AsyncStorage from '@react-native-async-storage/async-storage'
import navigationService from './navigationService'
import * as Notifications from 'expo-notifications'
import Login from '../screens/Login/Login'
import Register from '../screens/Register/Register'
import ForgotPassword from '../screens/ForgotPassword/ForgotPassword'
import SetYourPassword from '../screens/ForgotPassword/SetYourPassword'
import CreateAccount from '../screens/CreateAccount/CreateAccount'
import ItemDetail from '../screens/ItemDetail/ItemDetail'
import MyOrders from '../screens/MyOrders/MyOrders'
import Cart from '../screens/Cart/Cart'
import SaveAddress from '../screens/SaveAddress/SaveAddress'
import RateAndReview from '../screens/RateAndReview/RateAndReview'
import Payment from '../screens/Payment/Payment'
import Help from '../screens/Help/Help'
import Paypal from '../screens/Paypal/Paypal'
import StripeCheckout from '../screens/Stripe/StripeCheckout'
import Profile from '../screens/Profile/Profile'
import Addresses from '../screens/Addresses/Addresses'
import NewAddress from '../screens/NewAddress/NewAddress'
import EditAddress from '../screens/EditAddress/EditAddress'
import CartAddress from '../screens/CartAddress/CartAddress'
import FullMap from '../screens/FullMap/FullMap'
import OrderDetail from '../screens/OrderDetail/OrderDetail'
import Settings from '../screens/Settings/Settings'
import HelpBrowser from '../screens/HelpBrowser/HelpBrowser'
import Main from '../screens/Main/Main'
import Restaurant from '../screens/Restaurant/Restaurant'
import About from '../screens/About'
import SelectLocation from '../screens/SelectLocation'
import AddNewAddress from '../screens/SelectLocation/AddNewAddress'
import CurrentLocation from '../screens/CurrentLocation'
import ThemeContext from '../ui/ThemeContext/ThemeContext'
import { theme } from '../utils/themeColors'
import screenOptions from './screenOptions'
import { LocationContext } from '../context/Location'
import Reorder from '../screens/Reorder/Reorder'
import Favourite from '../screens/Favourite/Favourite'
import ChatScreen from '../screens/ChatWithRider/ChatScreen'
import { DarkBackButton, RightButton } from '../components/Header/HeaderIcons/HeaderIcons'
import EmailOtp from '../screens/Otp/Email/EmailOtp'
import PhoneOtp from '../screens/Otp/Phone/PhoneOtp'
import ForgotPasswordOtp from '../screens/Otp/ForgotPassword/ForgetPasswordOtp'
import PhoneNumber from '../screens/PhoneNumber/PhoneNumber'
import { useApolloClient, gql } from '@apollo/client'
import { myOrders } from '../apollo/queries'
import Checkout from '../screens/Checkout/Checkout'
import Menu from '../screens/Menu/Menu'
import Reviews from '../screens/Reviews'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import BottomTabIcon from '../components/BottomTabIcon/BottomTabIcon'
import { useTranslation } from 'react-i18next'
import Collection from '../screens/Collection/Collection'
import MapSection from '../screens/MapSection'
import Account from '../screens/Account/Account'
import EditName from '../components/Account/EditName/EditName'
import SearchScreen from '../screens/Search/SearchScreen'
import UserContext from '../context/User'
import { Easing, Platform, StyleSheet, View, TouchableOpacity, Animated, PanResponder, Dimensions } from 'react-native'
import { BlurView } from 'expo-blur'
import CategoryPage from '../components/SubCategoryPage/SubCategoryPage'
// import HypCheckout from '../screens/Hyp/HypCheckout'
import NewRestaurantDetailDesign from '../components/NewRestaurantDetailDesign/RestaurantDetailDesign'
import { SLIDE_RIGHT_WITH_CURVE_ANIM, SLIDE_UP_RIGHT_ANIMATION, AIMATE_FROM_CENTER, SLIDE_UP_RIGHT_ANIMATION_FIXED_HEADER } from '../utils/constants'
import * as LocationImport from 'expo-location'

const NavigationStack = createStackNavigator()
const Location = createStackNavigator()
const Tab = createBottomTabNavigator()

function MainNavigator() {
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]

  return (
    <NavigationStack.Navigator
      screenOptions={screenOptions({
        theme: themeContext.ThemeValue,
        headerMenuBackground: currentTheme.headerMenuBackground,
        backColor: currentTheme.headerBackground,
        lineColor: currentTheme.horizontalLine,
        textColor: currentTheme.headerText,
        iconColor: currentTheme.iconColorPink,
        headerShown: false
      })}
    >
      <NavigationStack.Screen
        name='Main'
        component={BottomTabNavigator}
        options={{
          headerShown: false,
          gestureDirection: 'vertical-inverted',
          cardStyleInterpolator: CardStyleInterpolators.forScaleFromCenterAndroid
        }}
      />
      <NavigationStack.Screen name='Menu' component={Menu} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen
        name='NewRestaurantDetailDesign'
        component={NewRestaurantDetailDesign}
        options={{
          header: () => null,
          ...AIMATE_FROM_CENTER
        }}
      />
      <NavigationStack.Screen
        name='CategoryPage'
        component={CategoryPage}
        options={{
          header: () => null,
          ...SLIDE_RIGHT_WITH_CURVE_ANIM
        }}
      />
      <NavigationStack.Screen
        name='Restaurant'
        component={Restaurant}
        options={{
          header: () => null,
          ...AIMATE_FROM_CENTER
        }}
      />
      <NavigationStack.Screen name='ItemDetail' component={ItemDetail} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='Cart' component={Cart} options={SLIDE_UP_RIGHT_ANIMATION_FIXED_HEADER} />
      <NavigationStack.Screen name='Checkout' component={Checkout} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='Profile' component={Profile} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='Addresses' component={Addresses} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='NewAddress' component={NewAddress} />
      <NavigationStack.Screen name='EditAddress' component={EditAddress} />
      <NavigationStack.Screen name='FullMap' component={FullMap} options={SLIDE_UP_RIGHT_ANIMATION} />
      <NavigationStack.Screen name='CartAddress' component={CartAddress} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='Payment' component={Payment} />
      <NavigationStack.Screen
        name='OrderDetail'
        component={OrderDetail}
        options={{
          // headerTransparent: true,
          // headerRight: null,
          // title: '',
          headerBackImage: () =>
            DarkBackButton({
              iconColor: currentTheme.backIcon,
              iconBackground: currentTheme.backIconBackground
            }),
          ...SLIDE_RIGHT_WITH_CURVE_ANIM
        }}
      />
      <NavigationStack.Screen name='Settings' component={Settings} />
      <NavigationStack.Screen name='MyOrders' component={MyOrders} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='Reorder' component={Reorder} />
      <NavigationStack.Screen name='Help' component={Help} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='HelpBrowser' component={HelpBrowser} />
      <NavigationStack.Screen name='About' component={About} options={{ header: () => null, ...SLIDE_RIGHT_WITH_CURVE_ANIM }} />
      <NavigationStack.Screen name='Reviews' component={Reviews} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='Paypal' component={Paypal} />
      <NavigationStack.Screen name='RateAndReview' component={RateAndReview} />

      <NavigationStack.Screen name='StripeCheckout' component={StripeCheckout} />

      {/* Authentication Login */}
      <NavigationStack.Screen name='CreateAccount' component={CreateAccount} />
      <NavigationStack.Screen name='Login' component={Login} />
      <NavigationStack.Screen name='Register' component={Register} />
      <NavigationStack.Screen name='PhoneNumber' component={PhoneNumber} />
      <NavigationStack.Screen name='ForgotPassword' component={ForgotPassword} />
      <NavigationStack.Screen name='SetYourPassword' component={SetYourPassword} />
      <NavigationStack.Screen name='EmailOtp' component={EmailOtp} />
      <NavigationStack.Screen name='PhoneOtp' component={PhoneOtp} />
      <NavigationStack.Screen name='ForgotPasswordOtp' component={ForgotPasswordOtp} />
      <NavigationStack.Screen name='SelectLocation' component={SelectLocation} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='AddNewAddress' component={AddNewAddress} />
      <NavigationStack.Screen name='SaveAddress' component={SaveAddress} />
      <NavigationStack.Screen name='Favourite' component={Favourite} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='ChatWithRider' component={ChatScreen} />
      <NavigationStack.Screen name='Collection' component={Collection} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='MapSection' component={MapSection} options={SLIDE_UP_RIGHT_ANIMATION} />
      <NavigationStack.Screen name='Account' component={Account} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <NavigationStack.Screen name='EditName' component={EditName} />
      <NavigationStack.Screen name='SearchScreen' component={SearchScreen} />
      {/* <NavigationStack.Screen name='HypCheckout' component={HypCheckout} /> */}
    </NavigationStack.Navigator>
  )
}

function LocationStack() {
  return (
    <Location.Navigator>
      <Location.Screen name='CurrentLocation' component={CurrentLocation} options={{ header: () => null }} />
      <Location.Screen name='SelectLocation' component={SelectLocation} />
      <Location.Screen name='AddNewAddress' component={AddNewAddress} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <Location.Screen name='Menu' component={Menu} options={SLIDE_RIGHT_WITH_CURVE_ANIM} />
      <Location.Screen name='Restaurant' component={Restaurant} options={{ header: () => null, ...AIMATE_FROM_CENTER }} />
      <NavigationStack.Screen
        name='Main'
        component={BottomTabNavigator}
        options={{
          headerShown: false,
          gestureDirection: 'vertical-inverted',
          cardStyleInterpolator: CardStyleInterpolators.forScaleFromCenterAndroid
        }}
      />
    </Location.Navigator>
  )
}

function LiquidGlassTabBar({ state, descriptors, navigation }) {
  const tabCount = state.routes.length
  const [barWidth, setBarWidth] = useState(Dimensions.get('window').width - 120)
  const indicatorX = useRef(new Animated.Value(0)).current
  const indicatorScale = useRef(new Animated.Value(1)).current
  const activeIndexRef = useRef(state.index)
  const barWidthRef = useRef(barWidth)
  const navigationRef = useRef(navigation)
  const stateRef = useRef(state)
  const tabCountRef = useRef(tabCount)
  const tabWidth = barWidth / tabCount

  useEffect(() => {
    barWidthRef.current = barWidth
  }, [barWidth])

  useEffect(() => {
    navigationRef.current = navigation
    stateRef.current = state
    tabCountRef.current = tabCount
  }, [navigation, state, tabCount])

  useEffect(() => {
    activeIndexRef.current = state.index
    const targetX = state.index * (barWidthRef.current / tabCount)
    Animated.spring(indicatorX, {
      toValue: targetX,
      useNativeDriver: true,
      tension: 120,
      friction: 14
    }).start()
  }, [state.index, barWidth, tabCount])

  const navigateToIndex = (index) => {
    const st = stateRef.current
    const nav = navigationRef.current
    const clamped = Math.max(0, Math.min(tabCount - 1, index))
    const route = st.routes[clamped]
    const event = nav.emit({ type: 'tabPress', target: route.key, canPreventDefault: true })
    if (!event.defaultPrevented && st.index !== clamped) {
      nav.navigate(route.name)
    }
  }

  const panResponder = useMemo(
    () => PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        const tw = barWidthRef.current / tabCount
        const touchX = evt.nativeEvent.locationX
        const touchIndex = Math.max(0, Math.min(tabCount - 1, Math.floor(touchX / tw)))
        indicatorX.stopAnimation()
        Animated.spring(indicatorX, {
          toValue: touchIndex * tw,
          useNativeDriver: true,
          tension: 180,
          friction: 16
        }).start()
        Animated.spring(indicatorScale, { toValue: 1.08, useNativeDriver: true, tension: 200, friction: 12 }).start()
        activeIndexRef.current = touchIndex
      },
      onPanResponderMove: (evt) => {
        const tw = barWidthRef.current / tabCount
        const touchX = Math.max(0, Math.min(barWidthRef.current - 1, evt.nativeEvent.locationX))
        const targetX = Math.max(0, Math.min(barWidthRef.current - tw, touchX - tw / 2))
        indicatorX.setValue(targetX)
        const hoverIndex = Math.max(0, Math.min(tabCount - 1, Math.floor(touchX / tw)))
        activeIndexRef.current = hoverIndex
      },
      onPanResponderRelease: (evt) => {
        const tw = barWidthRef.current / tabCount
        const touchX = Math.max(0, Math.min(barWidthRef.current - 1, evt.nativeEvent.locationX))
        const targetIndex = Math.max(0, Math.min(tabCount - 1, Math.floor(touchX / tw)))
        Animated.spring(indicatorX, {
          toValue: targetIndex * tw,
          useNativeDriver: true,
          tension: 140,
          friction: 14
        }).start()
        Animated.spring(indicatorScale, { toValue: 1, useNativeDriver: true, tension: 200, friction: 12 }).start()
        navigateToIndex(targetIndex)
      },
      onPanResponderTerminate: () => {
        indicatorX.flattenOffset()
        const tw = barWidthRef.current / tabCount
        Animated.spring(indicatorX, { toValue: activeIndexRef.current * tw, useNativeDriver: true }).start()
        Animated.spring(indicatorScale, { toValue: 1, useNativeDriver: true }).start()
      }
    }),
    [tabCount]
  )

  return (
    <View
      style={{
        position: 'absolute',
        left: 60,
        right: 60,
        bottom: Platform.OS === 'ios' ? 30 : 14,
        height: 56,
        borderRadius: 28,
        overflow: 'hidden',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 20,
        elevation: 16
      }}
    >
      <BlurView
        tint='systemChromeMaterialLight'
        intensity={55}
        style={StyleSheet.absoluteFill}
      />
      <View
        style={{
          ...StyleSheet.absoluteFillObject,
          backgroundColor: 'rgba(255,255,255,0.25)',
          borderWidth: 0.5,
          borderColor: 'rgba(255,255,255,0.5)',
          borderRadius: 28
        }}
      />
      <View
        style={{ flex: 1, flexDirection: 'row', alignItems: 'center' }}
        onLayout={(e) => setBarWidth(e.nativeEvent.layout.width)}
        {...panResponder.panHandlers}
      >
        <Animated.View
          pointerEvents='none'
          style={{
            position: 'absolute',
            left: 4,
            top: 4,
            bottom: 4,
            width: Math.max(tabWidth - 8, 40),
            borderRadius: 22,
            backgroundColor: 'rgba(255,255,255,0.55)',
            borderWidth: 0.5,
            borderColor: 'rgba(255,255,255,0.7)',
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.08,
            shadowRadius: 8,
            transform: [{ translateX: indicatorX }, { scale: indicatorScale }]
          }}
        />
        {state.routes.map((route, index) => {
          const isFocused = state.index === index
          const color = isFocused ? '#EB1700' : '#3C3C43'
          return (
            <TouchableOpacity
              key={route.key}
              accessibilityRole='button'
              onPress={() => navigateToIndex(index)}
              activeOpacity={0.8}
              style={{ flex: 1, alignItems: 'center', justifyContent: 'center', height: '100%' }}
            >
              <BottomTabIcon name={route.name.toLowerCase()} size={22} color={color} />
            </TouchableOpacity>
          )
        })}
      </View>
    </View>
  )
}

function BottomTabNavigator() {
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const { t } = useTranslation()
  const { profile: userProfile } = useContext(UserContext)
  return (
    <Tab.Navigator
      tabBar={(props) => <LiquidGlassTabBar {...props} />}
      screenOptions={{
        headerRight: () => <RightButton icon='cart' iconColor={currentTheme.iconColor} menuHeader={false} t={t} />
      }}
    >
      <Tab.Screen
        name='Discovery'
        component={Main}
        options={{
          tabBarLabel: t('Home')
        }}
      />
      <Tab.Screen
        name='Search'
        component={SearchScreen}
        options={{
          tabBarLabel: t('search')
        }}
      />
      <Tab.Screen
        name='Profile'
        component={userProfile ? Profile : CreateAccount}
        options={{
          tabBarLabel: t('Account')
        }}
      />
    </Tab.Navigator>
  )
}

function AppContainer() {
  const client = useApolloClient()
  const { permissionState, setPermissionState, location } = useContext(LocationContext)
  const lastNotificationResponse = Notifications.useLastNotificationResponse()

  const [isLoadingPermission, setIsLoadingPermission] = React.useState(true)

  const handleNotification = useCallback(
    async (response) => {
      const { _id } = response.notification.request.content.data
      const lastNotificationHandledId = await AsyncStorage.getItem('@lastNotificationHandledId')
      await client.query({
        query: gql`
          ${myOrders}
        `,
        fetchPolicy: 'network-only'
      })
      const identifier = response.notification.request.identifier
      if (lastNotificationHandledId === identifier) return
      await AsyncStorage.setItem('@lastNotificationHandledId', identifier)
      navigationService.navigate('OrderDetail', {
        _id
      })
    },
    [lastNotificationResponse]
  )

  // Handlers
  const init = async () => {
    try {
      const permission_state = await LocationImport.getForegroundPermissionsAsync()
      console.log({permission_state})

      setPermissionState(permission_state)
      setIsLoadingPermission(false)
    } finally {
      setIsLoadingPermission(false)
    }
  }

  useEffect(() => {
    init()
  }, [])

  useEffect(() => {
    if (lastNotificationResponse && lastNotificationResponse.notification.request.content.data?.type === 'order' && lastNotificationResponse.actionIdentifier === Notifications.DEFAULT_ACTION_IDENTIFIER) {
      handleNotification(lastNotificationResponse)
    }
  }, [lastNotificationResponse])

  console.log('-------------')
  console.log('-------------')
  console.log({ permissionState, location })

  if (isLoadingPermission) return

  return (
    <SafeAreaProvider>
      <NavigationContainer
        ref={(ref) => {
          navigationService.setGlobalRef(ref)
        }}
      >
        {!permissionState?.granted || !location ? <LocationStack /> : <MainNavigator />}

        {/* {<LocationStack />}
        <MainNavigator /> */}
      </NavigationContainer>
    </SafeAreaProvider>
  )
}

export default AppContainer
