import * as SplashScreen from 'expo-splash-screen'
import React, { useCallback, useEffect, useState } from 'react'
import { StyleSheet, View, Image, Dimensions } from 'react-native'
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming
} from 'react-native-reanimated'

export default function AnimatedSplashScreen({ children }) {
  const opacityAnimation = useSharedValue(1)
  const scaleAnimation = useSharedValue(1)
  const [isAppReady, setAppReady] = useState(false)
  const [isSplashComplete, setSplashComplete] = useState(false)

  useEffect(() => {
    if (isAppReady) {
      opacityAnimation.value = withTiming(0, {
        duration: 400,
        easing: Easing.out(Easing.exp)
      })

      scaleAnimation.value = withTiming(
        1.05,
        {
          duration: 400,
          easing: Easing.out(Easing.exp)
        },
        () => {
          runOnJS(setSplashComplete)(true)
        }
      )
    }
  }, [isAppReady])

  const onImageLoaded = useCallback(async () => {
    try {
      await SplashScreen.hideAsync()
    } catch (e) {
      // Handle errors
    } finally {
      // Show splash image briefly before fading
      setTimeout(() => setAppReady(true), 1200)
    }
  }, [])

  const animatedStyle = useAnimatedStyle(() => {
    return {
      opacity: opacityAnimation.value,
      transform: [{ scale: scaleAnimation.value }]
    }
  })

  return (
    <View style={{ flex: 1 }}>
      {isSplashComplete ? children : null}
      <Animated.View
        pointerEvents='none'
        style={[
          StyleSheet.absoluteFill,
          animatedStyle,
          { backgroundColor: '#FFFFFF' }
        ]}
      >
        <Image
          source={require('./../../../assets/splash-custom.png')}
          style={{ width: Dimensions.get('window').width, height: Dimensions.get('window').height }}
          resizeMode='cover'
          onLoad={onImageLoaded}
        />
      </Animated.View>
    </View>
  )
}