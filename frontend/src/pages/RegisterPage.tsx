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
import { useFeedback } from '../hooks/useFeedback'

interface RegisterForm {
  name: string
  email: string
  password: string
}

export function RegisterPage() {
  const { signUp } = useAuth()
  const { showMessage } = useFeedback()
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterForm>({ defaultValues: { name: '', email: '', password: '' } })

  const onSubmit = async (form: RegisterForm) => {
    setError(null)
    try {
      await signUp(form.name, form.email, form.password)
      showMessage('Conta criada com sucesso')
      navigate('/orders', { replace: true })
    } catch (err) {
      setError(extractErrorMessage(err, 'Nao foi possivel criar a conta'))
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
              Criar conta
            </Typography>
          </Stack>

          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Stack spacing={2}>
              {error ? <Alert severity="error">{error}</Alert> : null}
              <TextField
                label="Nome"
                fullWidth
                error={Boolean(errors.name)}
                helperText={errors.name?.message}
                {...register('name', { required: 'Informe o nome' })}
              />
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
                autoComplete="new-password"
                fullWidth
                error={Boolean(errors.password)}
                helperText={errors.password?.message ?? 'Minimo de 6 caracteres'}
                {...register('password', {
                  required: 'Informe a senha',
                  minLength: { value: 6, message: 'A senha deve ter no minimo 6 caracteres' },
                })}
              />
              <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
                {isSubmitting ? 'Criando...' : 'Criar conta'}
              </Button>
            </Stack>
          </Box>

          <Typography variant="body2" sx={{ mt: 3, textAlign: 'center' }}>
            Ja tem conta?{' '}
            <Link component={RouterLink} to="/login">
              Entrar
            </Link>
          </Typography>
        </CardContent>
      </Card>
    </Box>
  )
}
