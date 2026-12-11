import LoginForm from './login-form'

type LoginPageProps = {
  searchParams: Promise<{ registered?: string; reset?: string }>
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const params = await searchParams
  return (
    <LoginForm
      professional={false}
      registered={params.registered === 'true'}
      reset={params.reset === 'true'}
    />
  )
}
