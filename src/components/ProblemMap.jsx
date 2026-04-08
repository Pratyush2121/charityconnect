//import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { useState } from 'react';

const containerStyle = { width: '100%', height: '400px' };
const defaultCenter = { lat: 20.5937, lng: 78.9629 }; // India center

export default function ProblemMap({ problems = [] }) {
  const [selected, setSelected] = useState(null);

  const { isLoaded } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_KEY || ''
  });

  if (!isLoaded) return (
    <div className="w-full h-64 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
      Loading map...
    </div>
  );

  return (
    <GoogleMap mapContainerStyle={containerStyle} center={defaultCenter} zoom={5}>
      {problems.map(p => {
        const coords = p.location?.coordinates?.coordinates;
        if (!coords || !coords[0]) return null;
        return (
          <Marker
            key={p._id}
            position={{ lat: coords[1], lng: coords[0] }}
            icon={p.isEmergency
              ? 'http://maps.google.com/mapfiles/ms/icons/red-dot.png'
              : 'http://maps.google.com/mapfiles/ms/icons/green-dot.png'}
            onClick={() => setSelected(p)}
          />
        );
      })}
      {selected && (
        <InfoWindow
          position={{
            lat: selected.location.coordinates.coordinates[1],
            lng: selected.location.coordinates.coordinates[0]
          }}
          onCloseClick={() => setSelected(null)}>
          <div style={{ maxWidth: '200px' }}>
            {selected.isEmergency && <p style={{ color: 'red', fontWeight: 'bold', fontSize: '11px' }}>🚨 EMERGENCY</p>}
            <p style={{ fontWeight: 'bold', fontSize: '13px' }}>{selected.title}</p>
            <p style={{ fontSize: '11px', color: '#666', marginTop: '4px' }}>{selected.description?.slice(0, 80)}...</p>
            <p style={{ fontSize: '10px', color: '#999', marginTop: '4px' }}>
              Status: {selected.caseStatus?.replace('_', ' ')}
            </p>
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
}