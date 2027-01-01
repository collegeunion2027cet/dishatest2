import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { CET_DEPARTMENTS } from '../../../shared/constants.js'
import { getEventFormConfig } from '../../../shared/eventFormRules.js'
import { validators } from '../../../shared/hooks.js'
import Field from '../UI/Field.jsx'

function buildInitialMeta(fields, existingMeta = {}) {
  const next = { ...existingMeta }
  for (const f of fields) {
    if (next[f.key] == null) {
      next[f.key] = f.type === 'select' ? f.options?.[0] || '' : ''
    }
  }
  return next
}

function buildInitialPlayerMeta(playerField, slotIndex, getDefault, existing = {}) {
  if (!playerField) return {}
  if (existing && existing[playerField.key] != null) return { ...existing }
  if (getDefault) return getDefault(slotIndex)
  return {
    [playerField.key]:
      playerField.type === 'select' ? playerField.options?.[0] || '' : '',
  }
}

export default function RegistrationForm({ event, user, initial, onReview }) {
  const initialConfig = getEventFormConfig(event, initial?.meta)
  const [eventMeta, setEventMeta] = useState(() =>
    buildInitialMeta(initialConfig.extraFields, initial?.meta),
  )

  const config = getEventFormConfig(event, eventMeta)

  const [person, setPerson] = useState(() => ({
    name: initial?.participant?.name ?? user?.name ?? '',
    email: initial?.participant?.email ?? user?.email ?? '',
    phone: initial?.participant?.phone ?? user?.mobile ?? '',
    department:
      initial?.participant?.department ??
      user?.department ??
      CET_DEPARTMENTS[0].code,
    meta: buildInitialPlayerMeta(
      initialConfig.playerField,
      0,
      initialConfig.getDefaultMemberMeta,
      initial?.participant?.meta,
    ),
  }))

  const [members, setMembers] = useState(() => {
    const needed = Math.max(config.minMembers - 1, 0)
    const existing = Array.isArray(initial?.members) ? initial.members : null
    if (existing) {
      const padded = [...existing]
      while (padded.length < needed) {
        padded.push({
          name: '',
          email: '',
          meta: buildInitialPlayerMeta(
            config.playerField,
            padded.length + 1,
            config.getDefaultMemberMeta,
          ),
        })
      }
      return padded.slice(0, Math.max(config.maxMembers - 1, 0)).map((m, idx) => ({
        name: m.name || '',
        email: m.email || '',
        meta: buildInitialPlayerMeta(
          config.playerField,
          idx + 1,
          config.getDefaultMemberMeta,
          m.meta,
        ),
        id: idx + 1,
      }))
    }

    return Array.from({ length: needed }, (_, idx) => ({
      name: '',
      email: '',
      meta: buildInitialPlayerMeta(
        config.playerField,
        idx + 1,
        config.getDefaultMemberMeta,
      ),
      id: idx + 1,
    }))
  })

  const [errors, setErrors] = useState({})

  const handleMetaChange = (field, val) => {
    const nextMeta = { ...eventMeta, [field.key]: val }
    setEventMeta(nextMeta)
    if (field.controlsTeamSize) {
      const nextCfg = getEventFormConfig(event, nextMeta)
      const needed = Math.max(nextCfg.minMembers - 1, 0)
      const cap = Math.max(nextCfg.maxMembers - 1, 0)
      setMembers((prev) => {
        const nextList = prev.slice(0, cap)
        while (nextList.length < needed) {
          const slotIdx = nextList.length + 1
          nextList.push({
            name: '',
            email: '',
            meta: buildInitialPlayerMeta(
              nextCfg.playerField,
              slotIdx,
              nextCfg.getDefaultMemberMeta,
            ),
            id: Date.now() + slotIdx,
          })
        }
        return nextList
      })
    }
  }

  const setMember = (id, patch) =>
    setMembers((list) =>
      list.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    )

  const validatePlayerExtraField = (playerField, metaObj) => {
    if (!playerField) return ''
    const val = metaObj?.[playerField.key] ?? ''
    if (playerField.validate) return playerField.validate(val)
    if (playerField.required) return validators.required(val)
    return ''
  }

  const submit = (e) => {
    e.preventDefault()
    const found = {}
    const add = (key, message) => {
      if (message) found[key] = message
    }

    add('name', validators.name(person.name))
    add('email', validators.email(person.email))
    add('phone', validators.phone(person.phone))
    add('department', validators.required(person.department))

    for (const field of config.extraFields) {
      const val = eventMeta[field.key]
      if (field.required) {
        add(`meta-${field.key}`, validators.required(val))
      }
    }

    if (config.playerField) {
      add(
        'leader-meta',
        validatePlayerExtraField(config.playerField, person.meta),
      )
    }

    if (config.maxMembers > 1) {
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
        if (config.playerField) {
          add(
            `m-meta-${m.id}`,
            validatePlayerExtraField(config.playerField, m.meta),
          )
        }
        emails.push(m.email.trim().toLowerCase())
      })

      if (config.validateTeam) {
        const teamErr = config.validateTeam(person.meta, members)
        if (teamErr) add('team-rule', teamErr)
      }
    }

    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) {
      if (first !== 'team-rule') {
        document.getElementById(first)?.focus()
      }
      return
    }

    onReview({
      eventId: event.id,
      meta: { ...eventMeta },
      metaDisplay: config.extraFields.map((f) => ({
        label: f.label,
        value: eventMeta[f.key],
      })),
      playerFieldLabel: config.playerField?.label || '',
      playerFieldKey: config.playerField?.key || '',
      participant: {
        name: person.name,
        email: person.email,
        phone: person.phone,
        department: person.department,
        ...(config.playerField ? { meta: { ...person.meta } } : {}),
      },
      ...(config.maxMembers > 1
        ? {
            members: members.map(({ name, email, meta }) => ({
              name: name.trim(),
              email: email.trim(),
              ...(config.playerField ? { meta: { ...meta } } : {}),
            })),
          }
        : {}),
    })
  }

  return (
    <form onSubmit={submit} noValidate>
      <div className="reg-rules-box">
        <p className="pixel reg-rules-kicker">ENTRY REQUIREMENTS</p>
        <p className="reg-rules-summary">{config.teamSummary}</p>
        {config.ruleHighlights.length > 0 && (
          <ul className="reg-rules-list">
            {config.ruleHighlights.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        )}
      </div>

      <p className="note">Fields marked * are required.</p>
      {Object.keys(errors).length > 0 && (
        <p className="error" role="alert">
          {errors['team-rule'] || 'Please fix the highlighted fields.'}
        </p>
      )}

      {config.extraFields.length > 0 && (
        <fieldset>
          <legend className="pixel">Event options</legend>
          <div className="form-grid">
            {config.extraFields.map((field) =>
              field.type === 'select' ? (
                <div className="field" key={field.key}>
                  <label htmlFor={`meta-${field.key}`}>
                    {field.label}
                    {field.required && <span aria-hidden="true"> *</span>}
                  </label>
                  <select
                    id={`meta-${field.key}`}
                    value={eventMeta[field.key] ?? ''}
                    onChange={(e) => handleMetaChange(field, e.target.value)}
                  >
                    {field.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                  {errors[`meta-${field.key}`] && (
                    <p className="error" id={`meta-${field.key}-error`}>
                      {errors[`meta-${field.key}`]}
                    </p>
                  )}
                </div>
              ) : (
                <Field
                  key={field.key}
                  id={`meta-${field.key}`}
                  label={field.label}
                  placeholder={field.placeholder}
                  required={field.required}
                  value={eventMeta[field.key] ?? ''}
                  error={errors[`meta-${field.key}`]}
                  onChange={(e) => handleMetaChange(field, e.target.value)}
                />
              ),
            )}
          </div>
        </fieldset>
      )}

      <fieldset>
        <legend className="pixel">{config.leaderTitle}</legend>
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

          {config.playerField &&
            (config.playerField.type === 'select' ? (
              <div className="field">
                <label htmlFor="leader-meta">
                  {config.playerField.label}
                  {config.playerField.required && <span aria-hidden="true"> *</span>}
                </label>
                <select
                  id="leader-meta"
                  value={person.meta?.[config.playerField.key] ?? ''}
                  onChange={(e) =>
                    setPerson({
                      ...person,
                      meta: {
                        ...person.meta,
                        [config.playerField.key]: e.target.value,
                      },
                    })
                  }
                >
                  {config.playerField.options.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                {errors['leader-meta'] && (
                  <p className="error" id="leader-meta-error">
                    {errors['leader-meta']}
                  </p>
                )}
              </div>
            ) : (
              <Field
                id="leader-meta"
                label={config.playerField.label}
                placeholder={config.playerField.placeholder}
                required={config.playerField.required}
                value={person.meta?.[config.playerField.key] ?? ''}
                error={errors['leader-meta']}
                onChange={(e) =>
                  setPerson({
                    ...person,
                    meta: {
                      ...person.meta,
                      [config.playerField.key]: e.target.value,
                    },
                  })
                }
              />
            ))}
        </div>
      </fieldset>

      {config.maxMembers > 1 && (
        <fieldset>
          <legend className="pixel">
            Team members ({1 + members.length} / {config.maxMembers})
          </legend>
          <p className="note">
            {config.minMembers === config.maxMembers
              ? `All ${config.minMembers} players are compulsory.`
              : config.minMembers === 1
                ? `1 participant compulsory. You may add up to ${config.optionalCount} optional ${config.optionalLabel.toLowerCase()}${config.optionalCount > 1 ? 's' : ''}.`
                : `${config.minMembers} players compulsory (Team Leader + ${config.compulsoryAdditional}). Add up to ${config.optionalCount} optional ${config.optionalLabel.toLowerCase()}${config.optionalCount > 1 ? 's' : ''}.`}
          </p>

          {members.map((m, idx) => {
            const isCompulsory = idx < config.minMembers - 1
            const slotTitle = config.getMemberLabel(idx)
            return (
              <div className="reg-member-block" key={m.id}>
                <div className="reg-member-head">
                  <span className="pixel reg-member-title">{slotTitle}</span>
                  <span
                    className={`badge ${isCompulsory ? 'reg-badge-req' : 'reg-badge-opt'}`}
                  >
                    {isCompulsory ? 'Compulsory' : 'Optional'}
                  </span>
                </div>

                <div
                  className={`member ${config.playerField ? 'has-extra' : ''}`}
                >
                  <Field
                    id={`m-name-${m.id}`}
                    label="Full name"
                    value={m.name}
                    error={errors[`m-name-${m.id}`]}
                    onChange={(e) => setMember(m.id, { name: e.target.value })}
                  />
                  <Field
                    id={`m-email-${m.id}`}
                    label="Email"
                    type="email"
                    value={m.email}
                    error={errors[`m-email-${m.id}`]}
                    onChange={(e) => setMember(m.id, { email: e.target.value })}
                  />

                  {config.playerField &&
                    (config.playerField.type === 'select' ? (
                      <div className="field">
                        <label htmlFor={`m-meta-${m.id}`}>
                          {config.playerField.label}
                          {config.playerField.required && (
                            <span aria-hidden="true"> *</span>
                          )}
                        </label>
                        <select
                          id={`m-meta-${m.id}`}
                          value={m.meta?.[config.playerField.key] ?? ''}
                          onChange={(e) =>
                            setMember(m.id, {
                              meta: {
                                ...m.meta,
                                [config.playerField.key]: e.target.value,
                              },
                            })
                          }
                        >
                          {config.playerField.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                        {errors[`m-meta-${m.id}`] && (
                          <p className="error" id={`m-meta-${m.id}-error`}>
                            {errors[`m-meta-${m.id}`]}
                          </p>
                        )}
                      </div>
                    ) : (
                      <Field
                        id={`m-meta-${m.id}`}
                        label={config.playerField.label}
                        placeholder={config.playerField.placeholder}
                        required={config.playerField.required}
                        value={m.meta?.[config.playerField.key] ?? ''}
                        error={errors[`m-meta-${m.id}`]}
                        onChange={(e) =>
                          setMember(m.id, {
                            meta: {
                              ...m.meta,
                              [config.playerField.key]: e.target.value,
                            },
                          })
                        }
                      />
                    ))}

                  {!isCompulsory && (
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm"
                      aria-label={`Remove ${slotTitle}`}
                      onClick={() =>
                        setMembers(members.filter((x) => x.id !== m.id))
                      }
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            )
          })}

          {members.length < config.maxMembers - 1 && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                const nextSlot = members.length + 1
                setMembers([
                  ...members,
                  {
                    id: Date.now(),
                    name: '',
                    email: '',
                    meta: buildInitialPlayerMeta(
                      config.playerField,
                      nextSlot,
                      config.getDefaultMemberMeta,
                    ),
                  },
                ])
              }}
            >
              <Plus size={16} aria-hidden="true" /> Add optional{' '}
              {config.optionalLabel.toLowerCase()} (
              {config.maxMembers - 1 - members.length} left)
            </button>
          )}
        </fieldset>
      )}

      <button className="btn btn-yellow" type="submit">
        REVIEW ▶
      </button>
    </form>
  )
}
