import React, { useContext } from 'react'
import { Image, TouchableOpacity, View, Text } from 'react-native'
import TextDefault from '../Text/TextDefault/TextDefault'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import styles from './styles'
import Ripple from 'react-native-material-ripple'
import { IMAGE_LINK } from '../../utils/constants'

const getCuisineEmoji = (name) => {
  const n = (name || '').toLowerCase()
  if (n.includes('salad')) return '🥗'
  if (n.includes('chinese') || n.includes('wok')) return '🥡'
  if (n.includes('italian') || n.includes('pizza')) return '🍕'
  if (n.includes('mexican') || n.includes('taco')) return '🌮'
  if (n.includes('japanese') || n.includes('bento') || n.includes('sushi')) return '🍱'
  if (n.includes('produce')) return '🥬'
  if (n.includes('dairy')) return '🥛'
  if (n.includes('bakery') || n.includes('bread')) return '🥖'
  if (n.includes('beverage') || n.includes('drink')) return '🥤'
  if (n.includes('snack')) return '🍿'
  return '🍽️'
}

const CollectionCard = ({ onPress, image, name }) => {
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]
  const imageUri = image || IMAGE_LINK

  return (
    <Ripple
      activeOpacity={0.8}
      onPress={onPress}
      style={styles(currentTheme).collectionCard}
      rippleColor={'#F5F5F5'}
      rippleContainerBorderRadius={8}
      rippleDuration={300}
    >
      <View style={styles().brandImgContainer}>
        <Image
          source={{ uri: imageUri }}
          style={styles().collectionImage}
          resizeMode='cover'
        />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 8, gap: 4 }}>
        <Text style={{ fontSize: 16 }}>{getCuisineEmoji(name)}</Text>
        <TextDefault
          Normal
          bolder
          textColor={currentTheme.gray700}
          isRTL
        >
          {name}
        </TextDefault>
      </View>
    </Ripple>
  )
}

export default CollectionCard
