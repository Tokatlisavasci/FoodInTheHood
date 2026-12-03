import React, { useContext } from 'react'
import { TouchableOpacity, View, Text } from 'react-native'
import TextDefault from '../Text/TextDefault/TextDefault'
import ThemeContext from '../../ui/ThemeContext/ThemeContext'
import { theme } from '../../utils/themeColors'
import styles from './styles'
import Ripple from 'react-native-material-ripple'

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

const CollectionCard = ({ onPress, name }) => {
  const themeContext = useContext(ThemeContext)
  const currentTheme = theme[themeContext.ThemeValue]

  return (
    <Ripple
      activeOpacity={0.8}
      onPress={onPress}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: currentTheme?.themeBackground || '#F2F2F2',
        borderRadius: 24,
        paddingHorizontal: 14,
        paddingVertical: 8,
        marginRight: 8,
        borderWidth: 1,
        borderColor: currentTheme?.horizontalLine || '#E5E5E5',
        gap: 6,
      }}
      rippleColor={'#F5F5F5'}
      rippleContainerBorderRadius={24}
      rippleDuration={300}
    >
      <Text style={{ fontSize: 18 }}>{getCuisineEmoji(name)}</Text>
      <TextDefault
        Normal
        bolder
        textColor={currentTheme?.fontMainColor || '#191919'}
        isRTL
      >
        {name}
      </TextDefault>
    </Ripple>
  )
}

export default CollectionCard
