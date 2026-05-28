import RegisterForm from '../../components/RegisterForm';

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#050c07] text-white p-6">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-3xl items-center justify-center">
        <RegisterForm />
      </div>
    </main>
  );
}
