import { useAuth } from '../context/AuthContext';

const Profile = () => {
  const { user } = useAuth();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-semibold text-slate-900">User Profile</h1>
        <div className="mt-6 space-y-3 text-slate-600">
          <p><span className="font-semibold text-slate-900">Name:</span> {user?.name}</p>
          <p><span className="font-semibold text-slate-900">Email:</span> {user?.email}</p>
          <p><span className="font-semibold text-slate-900">Role:</span> {user?.role}</p>
        </div>
      </div>
    </div>
  );
};

export default Profile;
