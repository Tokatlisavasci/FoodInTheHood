import React, { useCallback, useState } from 'react'
import { View, Image, ScrollView, TouchableOpacity } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import {
  MaterialCommunityIcons,
  FontAwesome5,
  Ionicons,
  SimpleLineIcons
} from '@expo/vector-icons'
import { IconButton } from 'react-native-paper'

// Components
import TextDefault from '../../Text/TextDefault/TextDefault'
import FavoriteButton from '../../FavButton/FavouriteButton'
import Bicycle from '../../../assets/SVG/Bicycle'

// Utils
import { scale } from '../../../utils/scaling'
import styles from './styles'

function RestaurantDetailHeader({
  restaurant,
  configuration,
  currentTheme,
  t,
  navigation,
  onOpenSearch
}) {
  const [toggle, setToggle] = useState(false)
  const [selectedFilter, setSelectedFilter] = useState('Featured')

  const handleNavigateToReviews = useCallback(() => {
    navigation.navigate('Reviews', {
      restaurantObject: { ...restaurant }
    })
  }, [navigation, restaurant])

  const handleNavigateToAbout = useCallback(() => {
    navigation.navigate('About', {
      restaurantObject: { ...restaurant }
    })
  }, [navigation, restaurant])

  const filters = ['Featured', 'Vegetarian', 'High protein', 'Spicy']

  return (
    <View style={styles(currentTheme).mainContainer}>
      {/* Hero section with store image */}
      <View style={styles(currentTheme).heroContainer}>
        <Image
          source={{ uri: restaurant?.image }}
          style={styles(currentTheme).heroImageBg}
          resizeMode='cover'
        />
        <LinearGradient
          colors={['rgba(0,0,0,0.15)', 'rgba(0,0,0,0.55)', 'rgba(0,0,0,0.85)']}
          style={styles(currentTheme).heroGradient}
        >
          {/* Top nav */}
          <View style={styles(currentTheme).topNav}>
            <TouchableOpacity
              activeOpacity={0.7}
              style={styles(currentTheme).navIconBtn}
              onPress={() => navigation.goBack()}
            >
              <Ionicons name='arrow-back' color='#FFFFFF' size={scale(18)} />
            </TouchableOpacity>

            <View style={{ flexDirection: 'row', gap: scale(8) }}>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles(currentTheme).navIconBtn}
                onPress={() => {}}
              >
                <Ionicons name='heart-outline' color='#FFFFFF' size={scale(18)} />
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles(currentTheme).navIconBtn}
                onPress={() => {}}
              >
                <Ionicons name='share-outline' color='#FFFFFF' size={scale(18)} />
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles(currentTheme).navIconBtn}
                onPress={() => {}}
              >
                <Ionicons name='ellipsis-horizontal' color='#FFFFFF' size={scale(18)} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Store header info */}
          <View style={styles(currentTheme).storeHeader}>
            <Image
              source={
                restaurant?.logo
                  ? { uri: restaurant.logo }
                  : require('../../../assets/images/defaultLogo.png')
              }
              style={styles(currentTheme).storeAvatar}
            />
            <View style={{ flex: 1 }}>
              <TextDefault
                H2
                bolder
                textColor='#FFFFFF'
                style={{ marginBottom: scale(2) }}
              >
                {restaurant?.name}
              </TextDefault>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(4) }}>
                <MaterialCommunityIcons
                  name='motorbike'
                  size={scale(12)}
                  color='#FFFFFF'
                />
                <TextDefault textColor='#FFFFFF' small>
                  DashPass • {restaurant?.shopType || 'Restaurant'} • {restaurant?.deliveryTime} min
                </TextDefault>
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Overlapping pill buttons */}
        <View style={styles(currentTheme).pillRowWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles(currentTheme).pillRowContent}
          >
            <TouchableOpacity
              style={styles(currentTheme).pillBtn}
              activeOpacity={0.8}
              onPress={handleNavigateToReviews}
            >
              <FontAwesome5 name='star' size={scale(12)} color='#FFFFFF' />
              <TextDefault textColor='#FFFFFF' bold small>
                {restaurant?.reviewData?.ratings ?? '4.7'} ★ ({restaurant?.reviewData?.total ?? '1k+'})
              </TextDefault>
              <TextDefault textColor='#FFFFFF' small style={{ opacity: 0.8 }}>
                See reviews
              </TextDefault>
            </TouchableOpacity>

            <TouchableOpacity style={styles(currentTheme).pillBtn} activeOpacity={0.8}>
              <MaterialCommunityIcons name='sparkles' size={scale(14)} color='#FFFFFF' />
              <TextDefault textColor='#FFFFFF' bold small>
                Customer favorite
              </TextDefault>
              <TextDefault textColor='#FFFFFF' small style={{ opacity: 0.8 }}>
                #2 in your area
              </TextDefault>
            </TouchableOpacity>

            <TouchableOpacity style={styles(currentTheme).pillBtn} activeOpacity={0.8}>
              <Image
                source={{ uri: restaurant?.image }}
                style={styles(currentTheme).pillThumb}
              />
              <TextDefault textColor='#FFFFFF' small>
                See all
              </TextDefault>
            </TouchableOpacity>
          </ScrollView>
        </View>
      </View>

      {/* Middle white section */}
      <View style={styles(currentTheme).whiteSection}>
        <TouchableOpacity activeOpacity={0.7}>
          <TextDefault
            textColor={currentTheme.fontThirdColor}
            style={{ textDecorationLine: 'underline' }}
            small
          >
            Service fee {configuration.currencySymbol}2.49 - {configuration.currencySymbol}9.99
          </TextDefault>
        </TouchableOpacity>

        {/* Delivery/Pickup toggle + group order */}
        <View style={styles(currentTheme).toggleRow}>
          <View style={styles(currentTheme).deliveryToggle}>
            <TouchableOpacity style={styles(currentTheme).toggleSelected}>
              <TextDefault textColor='#FFFFFF' bold small>
                Delivery
              </TextDefault>
            </TouchableOpacity>
            <TouchableOpacity style={styles(currentTheme).toggleUnselected}>
              <TextDefault textColor={currentTheme.fontThirdColor} bold small>
                Pickup
              </TextDefault>
            </TouchableOpacity>
          </View>
          <TouchableOpacity style={styles(currentTheme).groupOrderBtn}>
            <TextDefault textColor={currentTheme.fontThirdColor} bold small>
              Group order
            </TextDefault>
          </TouchableOpacity>
        </View>

        {/* Delivery info box */}
        <View style={styles(currentTheme).deliveryInfoBox}>
          <View style={{ flex: 1 }}>
            <TextDefault textColor='#E11D48' bold>
              {configuration.currencySymbol}0 delivery fee
            </TextDefault>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(4) }}>
              <TextDefault textColor={currentTheme.fontSecondColor} small>
                pricing & fees
              </TextDefault>
              <Ionicons name='information-circle-outline' size={scale(12)} color={currentTheme.fontSecondColor} />
            </View>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <TextDefault textColor={currentTheme.fontThirdColor} bold>
              {restaurant?.deliveryTime} min
            </TextDefault>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: scale(4) }}>
              <TextDefault textColor={currentTheme.fontSecondColor} small>
                delivery time
              </TextDefault>
              <Ionicons name='chevron-down' size={scale(14)} color={currentTheme.fontSecondColor} />
            </View>
          </View>
        </View>

        {/* Search / filter section */}
        <TextDefault H3 bolder textColor={currentTheme.fontThirdColor} style={{ marginTop: scale(8) }}>
          What can we help you find?
        </TextDefault>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: scale(8) }}>
          <View style={{ flexDirection: 'row', gap: scale(8) }}>
            {filters.map((f) => (
              <TouchableOpacity
                key={f}
                onPress={() => setSelectedFilter(f)}
                style={[
                  styles(currentTheme).filterPill,
                  selectedFilter === f && styles(currentTheme).filterPillSelected
                ]}
              >
                <TextDefault
                  small
                  bold
                  textColor={selectedFilter === f ? '#FFFFFF' : currentTheme.fontThirdColor}
                >
                  {f}
                </TextDefault>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>
    </View>
  )
}

export default React.memo(RestaurantDetailHeader)