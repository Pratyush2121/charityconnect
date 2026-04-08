// import React from 'react';
// import { Link } from 'react-router-dom';

// export default function ProblemCard({ problem }) {
//   const progressPercent = Math.round((problem.fundsCurrent / problem.fundsRequired) * 100) || 0;

//   return (
//     <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition">
//       {problem.image && (
//         <img src={problem.image} alt={problem.title} className="w-full h-48 object-cover" />
//       )}

//       <div className="p-4">
//         <div className="flex justify-between items-start mb-2">
//           <h3 className="font-bold text-lg">{problem.title}</h3>
//           <span className={`text-xs px-2 py-1 rounded ${
//             problem.severity === 'critical' ? 'bg-red-200 text-red-800' :
//             problem.severity === 'high' ? 'bg-orange-200 text-orange-800' :
//             'bg-yellow-200 text-yellow-800'
//           }`}>
//             {problem.severity}
//           </span>
//         </div>

//         <p className="text-gray-600 text-sm mb-3 line-clamp-2">{problem.description}</p>

//         <div className="mb-3">
//           <div className="flex justify-between text-sm mb-1">
//             <span className="text-gray-600">Funding Progress</span>
//             <span className="font-semibold">${problem.fundsCurrent} / ${problem.fundsRequired}</span>
//           </div>
//           <div className="w-full bg-gray-300 rounded-full h-2">
//             <div className="bg-blue-600 h-2 rounded-full" style={{ width: `${progressPercent}%` }}></div>
//           </div>
//         </div>

//         <Link
//           to={`/problems/${problem._id}`}
//           className="w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 text-center block"
//         >
//           View & Donate
//         </Link>
//       </div>
//     </div>
//   );
// }
