import { z } from 'zod'

import { volunteerSchemaRoute } from '@/app/api/volunteers/volunteer.schema'
import { deepTrim } from '@/constants'
import { prisma } from '@/lib/prisma'
import type { FormVolunteer } from '@/services/queries/volunteers/volunteers.type'

export const updateVolunteerById = async (data: FormVolunteer, id: string) => {
	try {
		const parsed = volunteerSchemaRoute
			.extend({
				id: z.uuid(),
			})
			.parse({ ...data, id })

		const { id: _, address, ...volunteerData } = deepTrim(parsed)

		return await prisma.$transaction(async (tx) => {
			await tx.volunteer.update({
				data: {
					...volunteerData,
				},
				where: {
					id,
				},
			})
			await tx.volunteerAddress.update({
				data: {
					...address,
				},
				where: {
					volunteerId: id,
				},
			})
		})
	} catch (error) {
		console.error('@updateVolunteerById error:', error)
		throw Error
	}
}
