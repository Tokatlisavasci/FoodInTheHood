// React and Hooks

// Interfaces
import { IGoogleMapsLoaderComponentProps } from '@/lib/utils/interfaces';

// Components
import { GoogleMapsContext } from '@/lib/context/global/google-maps.context';
import { useContext } from 'react';
import CustomLoader from '../../custom-progress-indicator';
import { useEffect } from 'react';

export const GoogleMapsLoader = ({
  children,
}: IGoogleMapsLoaderComponentProps) => {
  const context = useContext(GoogleMapsContext);

  console.log('GoogleMapsLoader - Context:', context);
  console.log('GoogleMapsLoader - isLoaded:', context?.isLoaded);

  useEffect(() => {
    console.log('GoogleMapsLoader - Context changed:', context);
  }, [context]);

  // Only block while a provider exists and is explicitly still loading.
  // If Google Maps isn't configured (no provider / no API key) or already loaded, render children.
  if (context && context.isLoaded === false) {
    console.warn('Google Maps not loaded, showing loader');
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          width: '100%',
        }}
      >
        <CustomLoader />
      </div>
    );
  }

  return <>{children}</>;
};