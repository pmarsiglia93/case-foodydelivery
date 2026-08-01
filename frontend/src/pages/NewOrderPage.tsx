import { useState } from 'react'
import { useFieldArray, useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Card from '@mui/material/Card'
import CardContent from '@mui/material/CardContent'
import Divider from '@mui/material/Divider'
import Grid from '@mui/material/Grid'
import IconButton from '@mui/material/IconButton'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import Tooltip from '@mui/material/Tooltip'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline'
import { extractErrorMessage } from '../api/client'
import { createOrder } from '../api/orders'
import { useFeedback } from '../hooks/useFeedback'
import { formatCurrency } from '../utils/format'

interface OrderFormItem {
  name: string
  quantity: number
  unitPrice: number
}

interface OrderForm {
  customerName: string
  customerPhone: string
  street: string
  number: string
  complement: string
  district: string
  city: string
  state: string
  zipCode: string
  items: OrderFormItem[]
}

const EMPTY_ITEM: OrderFormItem = { name: '', quantity: 1, unitPrice: 0 }

export function NewOrderPage() {
  const navigate = useNavigate()
  const { showMessage } = useFeedback()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    control,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<OrderForm>({
    defaultValues: {
      customerName: '',
      customerPhone: '',
      street: '',
      number: '',
      complement: '',
      district: '',
      city: '',
      state: '',
      zipCode: '',
      items: [{ ...EMPTY_ITEM }],
    },
  })

  const { fields, append, remove } = useFieldArray({ control, name: 'items' })
  const watchedItems = watch('items')

  // Apenas previa em tela: o valor oficial e calculado pelo backend
  const previewTotal = watchedItems.reduce((total, item) => {
    const quantity = Number(item?.quantity) || 0
    const unitPrice = Number(item?.unitPrice) || 0
    return total + quantity * unitPrice
  }, 0)

  const onSubmit = async (form: OrderForm) => {
    setError(null)
    try {
      const order = await createOrder({
        customerName: form.customerName,
        customerPhone: form.customerPhone,
        deliveryAddress: {
          street: form.street,
          number: form.number,
          complement: form.complement || undefined,
          district: form.district,
          city: form.city,
          state: form.state.toUpperCase(),
          zipCode: form.zipCode,
        },
        items: form.items.map((item) => ({
          name: item.name,
          quantity: Number(item.quantity),
          unitPrice: Number(item.unitPrice),
        })),
      })
      showMessage(`Pedido #${order.id} criado com sucesso`)
      navigate(`/orders/${order.id}`, { replace: true })
    } catch (err) {
      setError(extractErrorMessage(err, 'Nao foi possivel criar o pedido'))
    }
  }

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack direction="row" spacing={2} alignItems="center" sx={{ mb: 3 }}>
        <IconButton onClick={() => navigate('/orders')} aria-label="Voltar">
          <ArrowBackIcon />
        </IconButton>
        <Typography variant="h5" component="h1">
          Novo pedido
        </Typography>
      </Stack>

      {error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Stack spacing={3}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Cliente
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={7}>
                <TextField
                  label="Nome do cliente"
                  fullWidth
                  error={Boolean(errors.customerName)}
                  helperText={errors.customerName?.message}
                  {...register('customerName', { required: 'Informe o nome do cliente' })}
                />
              </Grid>
              <Grid item xs={12} sm={5}>
                <TextField
                  label="Telefone"
                  fullWidth
                  placeholder="(11) 98888-7777"
                  error={Boolean(errors.customerPhone)}
                  helperText={errors.customerPhone?.message}
                  {...register('customerPhone', {
                    required: 'Informe o telefone',
                    pattern: {
                      value: /\(?\d{2}\)?\s?\d{4,5}-?\d{4}/,
                      message: 'Telefone invalido',
                    },
                  })}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Endereco de entrega
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={8}>
                <TextField
                  label="Rua"
                  fullWidth
                  error={Boolean(errors.street)}
                  helperText={errors.street?.message}
                  {...register('street', { required: 'Informe a rua' })}
                />
              </Grid>
              <Grid item xs={6} sm={4}>
                <TextField
                  label="Numero"
                  fullWidth
                  error={Boolean(errors.number)}
                  helperText={errors.number?.message}
                  {...register('number', { required: 'Informe o numero' })}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField label="Complemento" fullWidth {...register('complement')} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Bairro"
                  fullWidth
                  error={Boolean(errors.district)}
                  helperText={errors.district?.message}
                  {...register('district', { required: 'Informe o bairro' })}
                />
              </Grid>
              <Grid item xs={12} sm={5}>
                <TextField
                  label="Cidade"
                  fullWidth
                  error={Boolean(errors.city)}
                  helperText={errors.city?.message}
                  {...register('city', { required: 'Informe a cidade' })}
                />
              </Grid>
              <Grid item xs={4} sm={3}>
                <TextField
                  label="UF"
                  fullWidth
                  inputProps={{ maxLength: 2 }}
                  error={Boolean(errors.state)}
                  helperText={errors.state?.message}
                  {...register('state', {
                    required: 'Informe a UF',
                    pattern: { value: /^[A-Za-z]{2}$/, message: 'UF com 2 letras' },
                  })}
                />
              </Grid>
              <Grid item xs={8} sm={4}>
                <TextField
                  label="CEP"
                  fullWidth
                  placeholder="01001-000"
                  error={Boolean(errors.zipCode)}
                  helperText={errors.zipCode?.message}
                  {...register('zipCode', {
                    required: 'Informe o CEP',
                    pattern: { value: /^\d{5}-?\d{3}$/, message: 'CEP invalido' },
                  })}
                />
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6">Itens</Typography>
              <Button
                size="small"
                startIcon={<AddIcon />}
                onClick={() => append({ ...EMPTY_ITEM })}
              >
                Adicionar item
              </Button>
            </Stack>

            <Stack spacing={2}>
              {fields.map((field, index) => (
                <Grid container spacing={2} key={field.id} alignItems="flex-start">
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Descricao"
                      fullWidth
                      error={Boolean(errors.items?.[index]?.name)}
                      helperText={errors.items?.[index]?.name?.message}
                      {...register(`items.${index}.name` as const, {
                        required: 'Informe o item',
                      })}
                    />
                  </Grid>
                  <Grid item xs={5} sm={2}>
                    <TextField
                      label="Qtd"
                      type="number"
                      fullWidth
                      inputProps={{ min: 1 }}
                      error={Boolean(errors.items?.[index]?.quantity)}
                      helperText={errors.items?.[index]?.quantity?.message}
                      {...register(`items.${index}.quantity` as const, {
                        required: 'Obrigatorio',
                        min: { value: 1, message: 'Minimo 1' },
                        valueAsNumber: true,
                      })}
                    />
                  </Grid>
                  <Grid item xs={5} sm={3}>
                    <TextField
                      label="Preco unitario"
                      type="number"
                      fullWidth
                      inputProps={{ min: 0, step: '0.01' }}
                      error={Boolean(errors.items?.[index]?.unitPrice)}
                      helperText={errors.items?.[index]?.unitPrice?.message}
                      {...register(`items.${index}.unitPrice` as const, {
                        required: 'Obrigatorio',
                        min: { value: 0.01, message: 'Maior que zero' },
                        valueAsNumber: true,
                      })}
                    />
                  </Grid>
                  <Grid item xs={2} sm={1}>
                    <Tooltip title={fields.length === 1 ? 'O pedido precisa de ao menos um item' : 'Remover item'}>
                      <span>
                        <IconButton
                          onClick={() => remove(index)}
                          disabled={fields.length === 1}
                          aria-label="Remover item"
                          sx={{ mt: 1 }}
                        >
                          <DeleteOutlineIcon />
                        </IconButton>
                      </span>
                    </Tooltip>
                  </Grid>
                </Grid>
              ))}
            </Stack>

            <Divider sx={{ my: 2 }} />

            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography color="text.secondary" variant="body2">
                Total estimado, confirmado pelo servidor ao salvar
              </Typography>
              <Typography variant="h6" color="primary">
                {formatCurrency(previewTotal)}
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        <Stack direction="row" spacing={2} justifyContent="flex-end">
          <Button onClick={() => navigate('/orders')} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button type="submit" variant="contained" size="large" disabled={isSubmitting}>
            {isSubmitting ? 'Salvando...' : 'Criar pedido'}
          </Button>
        </Stack>
      </Stack>
    </Box>
  )
}
