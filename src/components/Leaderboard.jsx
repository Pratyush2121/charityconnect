import React, { useEffect, useState } from 'react';
import axiosInstance from '../api/axios';

export default function Leaderboard() {
  const [topDonors, setTopDonors] = useState([]);

  useEffect(() => {
    const fetchTopDonors = async () => {
      try {
        const response = await axiosInstance.get('/donations?top=true');
        setTopDonors(response.data.donations.slice(0, 10));
      } catch (error) {
        console.error('Error fetching top donors:', error);
      }
    };

    fetchTopDonors();
  }, []);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold mb-4">💎 Top Contributors</h2>
      <div className="space-y-3">
        {topDonors.map((donor, index) => (
          <div key={donor._id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
            <div className="flex items-center gap-3">
              <span className="text-2xl font-bold text-blue-600">#{index + 1}</span>
              <div>
                <p className="font-semibold">{donor.donor?.name || 'Anonymous'}</p>
                <p className="text-sm text-gray-600">{donor.amount} donations</p>
              </div>
            </div>
            <span className="text-lg font-bold text-green-600">${donor.totalAmount}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
