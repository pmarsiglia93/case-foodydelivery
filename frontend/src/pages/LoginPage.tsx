import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link as RouterLink, useNavigate } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import DeliveryDiningIcon from '@mui/icons-material/DeliveryDining'
import { extractErrorMessage } from '../api/client'
import { PasswordField } from '../components/PasswordField'
import { useAuth } from '../hooks/useAuth'

interface LoginForm {
  email: string
  password: string
}

export function LoginPage() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({ defaultValues: { email: '', password: '' } })

  const onSubmit = async (form: LoginForm) => {
    setError(null)
    try {
      await signIn(form.email, form.password)
      navigate('/orders', { replace: true })
    } catch (err) {
      setError(extractErrorMessage(err, 'Nao foi possivel entrar'))
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 2,
      }}
    >
      <Card sx={{ width: '100%', maxWidth: 420 }}>
        <CardContent sx={{ p: 4 }}>
          <Stack spacing={1} alignItems="center" sx={{ mb: 3 }}>
            <DeliveryDiningIcon color="primary" sx={{ fontSize: 44 }} />
            <Typography variant="h5" component="h1">
              Foody Delivery
            </Typography>
            <Typography color="text.secondary" variant="body2">
              Rastreador de pedidos
            </Typography>
          </Stack>

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2}>
              {error ? <Alert severity="error">{error}</Alert> : null}
              <TextField
                label="E-mail"
                type="email"
                autoComplete="email"
                fullWidth
                error={Boolean(errors.email)}
                helperText={errors.email?.message}
                {...register('email', {
                  required: 'Informe o e-mail',
                  pattern: { value: /\S+@\S+\.\S+/, message: 'E-mail invalido' },
                })}
              />
              <PasswordField
                label="Senha"
                autoComplete="current-password"
                fullWidth
                error={Boolean(errors.password)}
                helperText={errors.password?.message}
                {...register('password', { required: 'Informe a senha' })}
              />
              <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                {isSubmitting ? 'Entrando...' : 'Entrar'}
              </Button>
            </Stack>
          </Box>

          <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
            Ainda nao tem conta?{' '}
            <Link component={RouterLink} to="/register">
              Cadastre-se
            </Link>
          </Typography>

          <Alert severity="info" sx={{ mt: 3 }}>
            Usuario demo: demo@foody.com / demo123
          </Alert>
        </CardContent>
      </Card>
    </Box>
  )
}
