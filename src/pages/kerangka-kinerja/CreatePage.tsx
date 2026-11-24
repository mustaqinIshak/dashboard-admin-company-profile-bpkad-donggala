import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CreateKerangkaForm } from '../../components/kerangka-kinerja';

const CreatePage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="container mx-auto py-6 px-4">
      {/* Header with back button */}
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => navigate('/kerangka-kinerja')}
          className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
        >
          <ChevronLeft size={20} />
          <span>Kembali</span>
        </button>
        <h1 className="text-3xl font-bold text-gray-900">Buat Kerangka Kinerja</h1>
      </div>

      {/* Form */}
      <CreateKerangkaForm />
    </div>
  );
};

export default CreatePage;
