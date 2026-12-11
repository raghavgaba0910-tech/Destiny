import LoginForm from '@/app/login/login-form'

type ProfessionalLoginPageProps = {
  searchParams: Promise<{ reset?: string }>
}

export default async function ProfessionalLoginPage({
  searchParams,
}: ProfessionalLoginPageProps) {
  const params = await searchParams
  return <LoginForm professional registered={false} reset={params.reset === 'true'} />
}
