'use client'

import { zodResolver } from '@hookform/resolvers/zod'
import { useLayoutEffect, useState } from 'react'
import { FormProvider, type SubmitHandler, useForm } from 'react-hook-form'

import { Button, Header, Turnstile } from '@/components/Atoms'
import { InputField } from '@/components/Molecules'
import { convertToBoolean } from '@/formatters'
import { useLogin } from '@/services/queries/auth'

import { DefinedNewPassword } from './DefinedNewPassword'
import { LoginButtonSchema, type LoginButtonSchemaType } from './LoginButton.schema'

export const LoginButton = () => {
	const methods = useForm({
		defaultValues: {
			email: '',
			password: '',
		},
		mode: 'onChange',
		resolver: zodResolver(LoginButtonSchema),
	})
	const { login, isPending, hasToDefineNewPassword, setHasToDefineNewPassword } = useLogin()
	const [token, setToken] = useState('')
	// Cada token só vale uma vez, então o widget é recriado após cada tentativa
	const [attempt, setAttempt] = useState(0)

	const handleSubmitLogin: SubmitHandler<LoginButtonSchemaType> = async (values) => {
		await login({
			email: values.email,
			password: values.password,
			turnstileToken: token,
		})
		setToken('')
		setAttempt((value) => value + 1)
	}

	useLayoutEffect(() => {
		setHasToDefineNewPassword(convertToBoolean(sessionStorage.getItem('hasToDefineNewPassword')))
	}, [setHasToDefineNewPassword])

	if (hasToDefineNewPassword) {
		return <DefinedNewPassword />
	}

	return (
		<aside className="flex h-screen w-full flex-col items-center justify-center space-y-6 p-6 md:p-8 lg:p-12">
			<Header>Acesse sua conta</Header>
			<FormProvider {...methods}>
				<form className="flex w-full flex-col gap-6" onSubmit={methods.handleSubmit(handleSubmitLogin)}>
					<InputField fieldName="email" type="email">
						Email
					</InputField>
					<InputField fieldName="password" type="password">
						Senha
					</InputField>
					<Turnstile key={attempt} onToken={setToken} />
					<Button
						className="items-center justify-center border-transparent bg-teal-500 text-base text-gray-50 transition-colors duration-500 hover:bg-teal-400 hover:text-slate-800"
						disabled={!methods.formState.isValid || !token}
						isLoading={isPending}
					>
						Entrar
					</Button>
				</form>
			</FormProvider>
		</aside>
	)
}
