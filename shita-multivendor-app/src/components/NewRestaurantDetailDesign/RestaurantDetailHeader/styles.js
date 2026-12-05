import { StyleSheet, Platform } from 'react-native'
import { scale } from '../../../utils/scaling'
import { StatusBar } from 'react-native'

const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight

const styles = (props = null) =>
  StyleSheet.create({
    mainContainer: {
      width: '100%',
      backgroundColor: '#FFFFFF'
    },
    heroContainer: {
      width: '100%',
      position: 'relative',
      height: scale(300),
      zIndex: 10
    },
    heroImageBg: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      height: '100%'
    },
    heroGradient: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      width: '100%',
      height: '100%',
      paddingTop: STATUSBAR_HEIGHT + scale(10),
      paddingBottom: scale(60),
      paddingHorizontal: scale(16),
      justifyContent: 'flex-end'
    },
    topNav: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: scale(12)
    },
    navIconBtn: {
      width: scale(36),
      height: scale(36),
      borderRadius: scale(18),
      backgroundColor: 'rgba(0,0,0,0.35)',
      justifyContent: 'center',
      alignItems: 'center'
    },
    heroImage: {
      width: '100%',
      height: scale(160),
      borderRadius: scale(12),
      marginBottom: scale(12)
    },
    storeHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: scale(12)
    },
    storeAvatar: {
      width: scale(48),
      height: scale(48),
      borderRadius: scale(24),
      borderWidth: 2,
      borderColor: '#FFFFFF',
      backgroundColor: '#FFFFFF'
    },
    pillRowWrap: {
      position: 'absolute',
      bottom: -scale(28),
      zIndex: 20,
      elevation: 20,
      left: scale(16),
      right: scale(16)
    },
    pillRowContent: {
      flexDirection: 'row',
      gap: scale(8),
      paddingVertical: scale(4)
    },
    pillBtn: {
      backgroundColor: 'rgba(92,82,73,0.85)',
      borderRadius: scale(12),
      paddingHorizontal: scale(12),
      paddingVertical: scale(8),
      flexDirection: 'row',
      alignItems: 'center',
      gap: scale(6),
      minWidth: scale(110)
    },
    pillThumb: {
      width: scale(24),
      height: scale(24),
      borderRadius: scale(6)
    },
    whiteSection: {
      backgroundColor: '#FFFFFF',
      paddingHorizontal: scale(16),
      zIndex: 1,
      paddingTop: scale(40),
      paddingBottom: scale(16),
      gap: scale(12)
    },
    toggleRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: scale(8)
    },
    deliveryToggle: {
      flexDirection: 'row',
      backgroundColor: '#F0F0F0',
      borderRadius: scale(20),
      padding: scale(4),
      flex: 1
    },
    toggleSelected: {
      backgroundColor: '#191919',
      borderRadius: scale(16),
      paddingVertical: scale(6),
      paddingHorizontal: scale(14),
      flex: 1,
      alignItems: 'center'
    },
    toggleUnselected: {
      paddingVertical: scale(6),
      paddingHorizontal: scale(14),
      flex: 1,
      alignItems: 'center'
    },
    groupOrderBtn: {
      borderWidth: 1,
      borderColor: '#191919',
      borderRadius: scale(20),
      paddingVertical: scale(8),
      paddingHorizontal: scale(14)
    },
    deliveryInfoBox: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#FFFFFF',
      borderWidth: 1,
      borderColor: '#E5E7EB',
      borderRadius: scale(12),
      padding: scale(12)
    },
    filterPill: {
      backgroundColor: '#F0F0F0',
      borderRadius: scale(20),
      paddingVertical: scale(8),
      paddingHorizontal: scale(14)
    },
    filterPillSelected: {
      backgroundColor: '#191919'
    }
  })

export default styles