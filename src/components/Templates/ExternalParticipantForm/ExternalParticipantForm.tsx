'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { FormProvider, type SubmitHandler, useForm } from 'react-hook-form'
import toast from 'react-hot-toast'

import { Step, Turnstile } from '@/components/Atoms'
import { AddressExternalForm, ParticipantExternalForm, PaymentExternalForm } from '@/components/Organisms'
import { MEMBERS, PAYMENT_METHOD_EXTERNAL_OPTIONS } from '@/constants'
import { formatDateToSendToApi } from '@/formatters'
import { useCreateParticipant } from '@/services/queries/participants'
import { generateToastError } from '@/utils/errors'

import { type FullSchemaType, fullSchema, stepsFields } from './ExternalParticipantForm.schema'

export type ExternalParticipantFormProps = {
	registrationValue?: number
	minAge?: number | null
	maxAge?: number | null
	eventId?: string
	isInterestedList?: boolean
	isNotHappening?: boolean
}

export const ExternalParticipantForm = ({
	registrationValue,
	minAge,
	maxAge,
	eventId,
	isInterestedList,
	isNotHappening,
}: ExternalParticipantFormProps) => {
	const [currentStep, setCurrentStep] = useState(0)
	const [token, setToken] = useState('')
	const [attempt, setAttempt] = useState(0)

	const { create, isPending } = useCreateParticipant()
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
			email: '',
			hasHealth: '',
			hasReligion: '',
			health: '',
			host: '',
			hostPhone: '',
			name: '',
			paymentMethod: undefined,
			phone: '',
			religion: '',
			responsible: '',
			responsiblePhone: '',
			terms: undefined,
		},
		mode: 'onChange',
		resolver: zodResolver(fullSchema(minAge, maxAge, isInterestedList)),
	})

	const handleNext = async () => {
		if (currentStep === stepsFields(minAge, maxAge).length - 1) return

		const fields = stepsFields(minAge, maxAge)[currentStep].fields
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

		const { hasReligion, religion, hasHealth, health, paymentMethod, terms, pixModal, ...data } = methods.getValues()

		const formattedData = {
			...data,
			...(hasReligion === 'Yes' && { religion }),
			...(hasHealth === 'Yes' && { health }),
			birthdate: formatDateToSendToApi(data.birthdate),
			eventId,
			hostPhone: data.hostPhone.replace(/\D/g, ''),
			phone: data.phone.replace(/\D/g, ''),
			responsiblePhone: data.responsiblePhone.replace(/\D/g, ''),
			...(isInterestedList && {
				inscriptionType: 'interested' as const,
				interested: true,
			}),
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
				toast.success(
					isInterestedList
						? 'Inscrição de interesse realizada com sucesso, caso hajam desistências, entraremos em contato'
						: 'Inscrição realizada com sucesso!'
				)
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
					isInterestedList={isInterestedList}
					isPending={isPending}
					steps={[
						{
							content: <ParticipantExternalForm isNotHappening={isNotHappening} />,
							title: 'Participante',
						},
						{
							content: (
								<>
									<AddressExternalForm type={MEMBERS.PARTICIPANT} />
									<Turnstile key={attempt} onToken={setToken} />
								</>
							),
							title: 'Endereço',
						},
						...(!isInterestedList
							? [
									{
										content: (
											<>
												<PaymentExternalForm registrationValue={registrationValue} setCurrentStep={setCurrentStep} />
												<Turnstile key={attempt} onToken={setToken} />
											</>
										),
										title: 'Pagamento',
									},
								]
							: []),
					]}
				/>
			</FormProvider>
		</div>
	)
}
