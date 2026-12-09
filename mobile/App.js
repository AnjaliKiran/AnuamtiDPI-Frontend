import React, { useState } from 'react'
import { Pressable, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native'
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context'

const terms = [
  ['Owner locker', 'LIC Insurance locker'],
  ['Receiver locker', 'Kaveri Hospital locker'],
  ['Purpose', 'Insurance claim verification'],
  ['Duration', '30 days from approval'],
  ['Conditions', 'Read-only access for claim verification. No onward sharing.'],
  ['Resource scope', 'Policy eligibility summary, Claim authorization form'],
  ['Data token', 'mock_ca_1042_7be291'],
]

export default function App() {
  const [status, setStatus] = useState('Pending')
  const [decision, setDecision] = useState(null)
  const canSave = decision !== null && decision !== status

  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.safe}>
        <StatusBar barStyle="dark-content" />
        <ScrollView contentContainerStyle={styles.screen}>
          <Text style={styles.brand}>AnumatiDPI</Text>
          <View style={styles.hero}>
            <Text style={styles.context}>CA-1042 · GUEST REVIEW</Text>
            <Text accessibilityRole="header" style={styles.title}>Consent artefact</Text>
            <Text style={styles.organization}>Kaveri Hospital</Text>
          </View>
          <View style={styles.panel}>
            <View style={styles.statusRow}>
              <Text accessibilityRole="header" style={styles.heading}>Consent terms</Text>
              <Text accessibilityLiveRegion="polite" style={[styles.badge, styles[status]]}>{status}</Text>
            </View>
            {terms.map(([label, value]) => (
              <View style={styles.field} key={label}>
                <Text style={styles.label}>{label}</Text>
                <Text selectable={label === 'Data token'} style={styles.value}>{value}</Text>
              </View>
            ))}
          </View>
          <View style={styles.panel}>
            <Text accessibilityRole="header" style={styles.heading}>Review decision</Text>
            <View accessibilityRole="radiogroup" style={styles.options}>
              {Object.entries({ Approved: 'Approve', Rejected: 'Reject' }).map(([value, label]) => (
                <Pressable key={value} accessibilityRole="radio"
                  accessibilityState={{ checked: decision === value }}
                  style={[styles.option, decision === value && styles.selected]}
                  onPress={() => setDecision(value)}>
                  <Text style={styles.optionText}>{label}</Text>
                </Pressable>
              ))}
            </View>
            <Pressable accessibilityRole="button" accessibilityState={{ disabled: !canSave }}
              disabled={!canSave} style={[styles.save, !canSave && styles.disabled]}
              onPress={() => setStatus(decision)}>
              <Text style={styles.saveText}>Save decision</Text>
            </Pressable>
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  )
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f2f6f3' },
  screen: { padding: 18, gap: 14, maxWidth: 560, width: '100%', alignSelf: 'center' },
  brand: { fontSize: 21, fontWeight: '800', color: '#194b39' },
  hero: { backgroundColor: '#172f2a', borderRadius: 16, padding: 18, gap: 3 },
  context: { color: '#bbdecb', fontSize: 13, fontWeight: '700' },
  title: { color: '#f1f9f2', fontSize: 29, fontWeight: '800' },
  organization: { color: '#bbdecb', fontSize: 16 },
  panel: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#dce7df', borderRadius: 13, padding: 14 },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  heading: { color: '#182d28', fontSize: 18, fontWeight: '700' },
  badge: { borderRadius: 14, overflow: 'hidden', paddingVertical: 4, paddingHorizontal: 9, fontSize: 13, fontWeight: '700' },
  Pending: { backgroundColor: '#fff1cf', color: '#754c03' },
  Approved: { backgroundColor: '#d7f4df', color: '#235e39' },
  Rejected: { backgroundColor: '#fbe1de', color: '#902e2c' },
  field: { borderTopWidth: 1, borderColor: '#e6eee8', marginTop: 8, paddingTop: 7 },
  label: { color: '#496359', fontSize: 13, fontWeight: '600' },
  value: { color: '#182d28', fontSize: 16 },
  options: { flexDirection: 'row', gap: 8, marginVertical: 12 },
  option: { flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 48, paddingHorizontal: 6, borderColor: '#c7d6ce', borderWidth: 1, borderRadius: 8 },
  selected: { backgroundColor: '#d7f4df', borderColor: '#225844' },
  optionText: { color: '#194b39', fontSize: 16, fontWeight: '700' },
  save: { backgroundColor: '#225844', alignItems: 'center', justifyContent: 'center', minHeight: 48, borderRadius: 8 },
  disabled: { opacity: 0.52 },
  saveText: { color: '#fff', fontSize: 16, fontWeight: '700' },
})
