'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { FormProvider, type SubmitHandler, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'

import { Step, Turnstile } from '@/components/Atoms'
import { AddressExternalForm, PaymentExternalForm } from '@/components/Organisms'
import { VolunteerExternalForm } from '@/components/Organisms/VolunteerExternalForm'
import { MEMBERS, PAYMENT_METHOD_EXTERNAL_OPTIONS } from '@/constants'
import { formatDateToSendToApi } from '@/formatters'
import { useCreateVolunteer } from '@/services/queries/volunteers'
import { generateToastError } from '@/utils/errors'

import { type FullSchemaType, fullSchema, stepsFields } from './ExternalVolunteerForm.schema'

export type ExternalVolunteerFormProps = {
	registrationValue?: number
	eventId?: string
}

export const ExternalVolunteerForm = ({ registrationValue, eventId }: ExternalVolunteerFormProps) => {
	const [currentStep, setCurrentStep] = useState(0)
	const [token, setToken] = useState('')
	const [attempt, setAttempt] = useState(0)

	const { create, isPending } = useCreateVolunteer()
	const methods = useForm<FullSchemaType>({
		defaultValues: {
			address: {
				city: '',
				neighborhood: '',
				number: '',
				state: '',
				street: '',
			},
			birthdate: '',
			called: '',
			cell: '',
			community: '',
			email: '',
			hasCell: '',
			hasHealth: '',
			health: '',
			name: '',
			paymentMethod: undefined,
			phone: '',
			pixModal: false,
			relative: '',
			relativePhone: '',
			terms: undefined,
		},
		mode: 'onChange',
		resolver: zodResolver(fullSchema),
	})

	const handleNext = async () => {
		if (currentStep === stepsFields.length - 1) return

		const fields = stepsFields[currentStep].fields
		const output = await methods.trigger(fields, {
			shouldFocus: true,
		})

		if (!output) return

		setCurrentStep((step) => step + 1)
	}

	const handlePrev = () => {
		if (currentStep === 0) return

		setCurrentStep((step) => step - 1)
	}

	const onSubmit: SubmitHandler<FullSchemaType> = async () => {
		if (!eventId) return
		if (!token) return toast.error('Aguarde a verificação de segurança e tente novamente')

		const { hasCell, cell, hasHealth, health, paymentMethod, terms, pixModal, ...data } = methods.getValues()

		const formattedData = {
			...data,
			...(hasCell === 'Yes' && { cell }),
			...(hasHealth === 'Yes' && { health }),
			birthdate: formatDateToSendToApi(data.birthdate),
			eventId,
			phone: data.phone.replace(/\D/g, ''),
			relativePhone: data.relativePhone.replace(/\D/g, ''),
		}

		const payload = { ...formattedData, turnstileToken: token }

		await create(payload, {
			onError: (error) => generateToastError(error, 'Erro ao realizar inscrição'),
			onSettled: () => {
				setToken('')
				setAttempt((value) => value + 1)
			},
			onSuccess: () => {
				if (paymentMethod === PAYMENT_METHOD_EXTERNAL_OPTIONS[1].value) {
					return methods.setValue('pixModal', true)
				}
				setCurrentStep(0)
				methods.reset()
				toast.success('Inscrição realizada com sucesso!')
			},
		})
	}

	return (
		<div className="flex w-full grow flex-col" id="stepper">
			<FormProvider {...methods}>
				<Step
					currentStep={currentStep}
					handleFinish={methods.handleSubmit(onSubmit)}
					handleNext={handleNext}
					handlePrev={handlePrev}
					isPending={isPending}
					steps={[
						{ content: <VolunteerExternalForm />, title: 'Voluntário' },
						{
							content: <AddressExternalForm type={MEMBERS.VOLUNTEER} />,
							title: 'Endereço',
						},
						{
							content: (
								<>
									<PaymentExternalForm registrationValue={registrationValue} setCurrentStep={setCurrentStep} />
									<Turnstile key={attempt} onToken={setToken} />
								</>
							),
							title: 'Pagamento',
						},
					]}
				/>
			</FormProvider>
		</div>
	)
}
