"use client"

/** No onChunkUrl needed — color section has no external dependencies to measure. */
export default function ColorSection() {
  const swatches = [
    { bg: "bg-primary",                   text: "text-on-primary",                   label: "primary" },
    { bg: "bg-primary-container",         text: "text-on-primary-container",         label: "primary-container" },
    { bg: "bg-secondary",                 text: "text-on-secondary",                 label: "secondary" },
    { bg: "bg-secondary-container",       text: "text-on-secondary-container",       label: "secondary-container" },
    { bg: "bg-tertiary",                  text: "text-on-tertiary",                  label: "tertiary" },
    { bg: "bg-tertiary-container",        text: "text-on-tertiary-container",        label: "tertiary-container" },
    { bg: "bg-error",                     text: "text-on-error",                     label: "error" },
    { bg: "bg-surface",                   text: "text-on-surface",                   label: "surface" },
    { bg: "bg-surface-container",         text: "text-on-surface",                   label: "surface-container" },
    { bg: "bg-surface-container-highest", text: "text-on-surface",                   label: "surface-container-highest" },
    { bg: "bg-inverse-surface",           text: "text-inverse-on-surface",           label: "inverse-surface" },
    { bg: "bg-outline",                   text: "text-surface",                      label: "outline" },
  ]

  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
      {swatches.map(({ bg, text, label }) => (
        <div key={label} className={`rounded-lg p-3 ${bg} ${text} text-xs font-medium`}>
          {label}
        </div>
      ))}
    </div>
  )
}
