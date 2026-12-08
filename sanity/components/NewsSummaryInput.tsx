'use client'

import { Button, Text } from '@sanity/ui'
import { set, useFormValue, type StringInputProps } from 'sanity'
import { portableTextToPlain, truncateSummary } from '../../lib/news-summary'

// Summary field for news posts, with a button that fills it from the article body
export default function NewsSummaryInput(props: StringInputProps) {
  const body = useFormValue(['body'])
  const bodyText = portableTextToPlain(body)

  const handleGenerate = () => {
    props.onChange(set(truncateSummary(bodyText, 200)))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {props.renderDefault(props)}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <Button
          text="Generate from article"
          mode="ghost"
          tone="primary"
          disabled={!bodyText}
          onClick={handleGenerate}
          style={{ alignSelf: 'flex-start' }}
        />
        <Text size={1} muted>
          {bodyText
            ? 'Fills the summary with the start of the article. Leave it empty to use the same text automatically.'
            : 'Write the article body first, then generate the summary here.'}
        </Text>
      </div>
    </div>
  )
}
