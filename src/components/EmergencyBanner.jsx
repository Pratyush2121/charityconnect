import React, { useEffect, useState } from 'react';
import axiosInstance from '../api/axios';

export default function EmergencyBanner() {
  const [emergencies, setEmergencies] = useState([]);

  useEffect(() => {
    const fetchEmergencies = async () => {
      try {
        const response = await axiosInstance.get('/problems?severity=critical');
        setEmergencies(response.data.problems.slice(0, 3));
      } catch (error) {
        console.error('Error fetching emergencies:', error);
      }
    };

    fetchEmergencies();
  }, []);

  if (emergencies.length === 0) return null;

  return (
    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4">
      <h3 className="font-bold mb-2">🚨 Critical Issues Needing Help</h3>
      <ul className="list-disc pl-5">
        {emergencies.map((emergency) => (
          <li key={emergency._id}>{emergency.title}</li>
        ))}
      </ul>
    </div>
  );
}
