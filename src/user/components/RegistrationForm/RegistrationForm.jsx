import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { CET_DEPARTMENTS } from '../../../shared/constants.js'
import { validators } from '../../../shared/hooks.js'
import Field from '../UI/Field.jsx'

export default function RegistrationForm({ event, user, initial, onReview }) {
  const isTeam = event.eventType === 'team'
  const { min, max } = event.teamSize ?? { min: 2, max: 6 }
  const [person, setPerson] = useState(
    initial?.participant ?? {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.mobile ?? '',
      college: 'College of Engineering Trivandrum',
      department: user?.department || CET_DEPARTMENTS[0].code,
      year: '1st Year',
    },
  )
  const [teamName, setTeamName] = useState(initial?.teamName ?? '')
  const [members, setMembers] = useState(() =>
    isTeam
      ? (
          initial?.members ??
          Array.from({ length: Math.max(min - 1, 0) }, () => ({
            name: '',
            email: '',
          }))
        ).map((m, id) => ({ ...m, id }))
      : [],
  )
  const [errors, setErrors] = useState({})

  const setMember = (id, patch) =>
    setMembers((list) =>
      list.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    )

  const submit = (e) => {
    e.preventDefault()
    const found = {}
    const add = (key, message) => {
      if (message) found[key] = message
    }

    add('name', validators.name(person.name))
    add('email', validators.email(person.email))
    add('phone', validators.phone(person.phone))
    add('college', validators.required(person.college))
    add('department', validators.required(person.department))
    add('year', validators.required(person.year))

    if (isTeam) {
      add('teamName', validators.name(teamName))
      const emails = [person.email.trim().toLowerCase()]
      members.forEach((m) => {
        add(`m-name-${m.id}`, validators.name(m.name))
        add(
          `m-email-${m.id}`,
          validators.email(m.email) ||
            (emails.includes(m.email.trim().toLowerCase())
              ? 'Each player needs a different email.'
              : ''),
        )
        emails.push(m.email.trim().toLowerCase())
      })
    }

    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      document.getElementById(first)?.focus()
      return
    }

    onReview({
      eventId: event.id,
      participant: person,
      ...(isTeam
        ? {
            teamName: teamName.trim(),
            members: members.map(({ name, email }) => ({ name, email })),
          }
        : {}),
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <p className="note">Fields marked * are required.</p>
      {Object.keys(errors).length > 0 && (
        <p className="error" role="alert">
          Please fix the highlighted fields.
        </p>
      )}
      {isTeam && (
        <fieldset>
          <legend className="pixel">Team</legend>
          <Field
            id="teamName"
            label="Team name"
            value={teamName}
            error={errors.teamName}
            onChange={(e) => setTeamName(e.target.value)}
          />
          <p className="note">
            {min}–{max} players including the team leader.
          </p>
        </fieldset>
      )}
      <fieldset>
        <legend className="pixel">
          {isTeam ? 'Team leader' : 'Participant'}
        </legend>
        <div className="form-grid">
          <Field
            id="name"
            label="Full name"
            autoComplete="name"
            value={person.name}
            error={errors.name}
            onChange={(e) => setPerson({ ...person, name: e.target.value })}
          />
          <Field
            id="email"
            label="Email"
            type="email"
            autoComplete="email"
            value={person.email}
            disabled={Boolean(user?.email)}
            error={errors.email}
            onChange={(e) => setPerson({ ...person, email: e.target.value })}
          />
          <Field
            id="phone"
            label="Mobile number"
            type="tel"
            autoComplete="tel"
            value={person.phone}
            error={errors.phone}
            onChange={(e) => setPerson({ ...person, phone: e.target.value })}
          />
          <Field
            id="college"
            label="College"
            autoComplete="organization"
            value={person.college}
            error={errors.college}
            onChange={(e) => setPerson({ ...person, college: e.target.value })}
          />
          <div className="field">
            <label htmlFor="department">
              Department<span aria-hidden="true"> *</span>
            </label>
            <select
              id="department"
              name="department"
              value={person.department}
              onChange={(e) =>
                setPerson({ ...person, department: e.target.value })
              }
            >
              {CET_DEPARTMENTS.map((d) => (
                <option key={d.code} value={d.code}>
                  {d.label}
                </option>
              ))}
            </select>
            {errors.department && (
              <p className="error" id="department-error">
                {errors.department}
              </p>
            )}
          </div>
          <Field
            id="year"
            label="Year of study"
            value={person.year}
            error={errors.year}
            onChange={(e) => setPerson({ ...person, year: e.target.value })}
          />
        </div>
      </fieldset>
      {isTeam && (
        <fieldset>
          <legend className="pixel">Team members</legend>
          {members.map((m, i) => (
            <div className="member" key={m.id}>
              <Field
                id={`m-name-${m.id}`}
                label={`Player ${i + 2} name`}
                value={m.name}
                error={errors[`m-name-${m.id}`]}
                onChange={(e) => setMember(m.id, { name: e.target.value })}
              />
              <Field
                id={`m-email-${m.id}`}
                label={`Player ${i + 2} email`}
                type="email"
                value={m.email}
                error={errors[`m-email-${m.id}`]}
                onChange={(e) => setMember(m.id, { email: e.target.value })}
              />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                disabled={members.length <= min - 1}
                aria-label={`Remove player ${i + 2}`}
                onClick={() => setMembers(members.filter((x) => x.id !== m.id))}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            disabled={members.length >= max - 1}
            onClick={() =>
              setMembers([...members, { id: Date.now(), name: '', email: '' }])
            }
          >
            <Plus size={16} aria-hidden="true" /> Add player
          </button>
        </fieldset>
      )}
      <button className="btn btn-yellow" type="submit">
        REVIEW ▶
      </button>
    </form>
  )
}
