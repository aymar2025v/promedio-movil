import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import Campo from './components/Campo';
import Boton from './components/Boton';
import { COLORES, ESPACIOS } from './utils/tema';
import {
  CRITERIOS,
  NOTA_MINIMA,
  calcularPromedio,
  desgloseAportes,
} from './utils/notas';

const NOTAS_VACAS = { parcial: '', trabajos: '', practicas: '', final: '' };

export default function App() {
  const [nombre, setNombre] = useState('');
  const [notas, setNotas] = useState(NOTAS_VACAS);
  const [resultado, setResultado] = useState(null);
  const [historial, setHistorial] = useState([]);

  const cambiarNota = (id, texto) => {
    setNotas((prev) => ({ ...prev, [id]: texto }));
  };

  const calcular = () => {
    const r = calcularPromedio(notas);
    setResultado(r);
    if (r.ok) {
      const aprobado = r.promedio >= NOTA_MINIMA;
      setHistorial((prev) => [
        {
          id: Date.now().toString(),
          nombre: nombre.trim() || 'Sin nombre',
          promedio: r.promedio,
          aprobado,
        },
        ...prev,
      ]);
    }
  };

  const limpiar = () => {
    setNombre('');
    setNotas(NOTAS_VACAS);
    setResultado(null);
  };

  const borrarHistorial = () => setHistorial([]);

  const aprobado =
    resultado && resultado.ok && resultado.promedio >= NOTA_MINIMA;

  const aportes = resultado && resultado.ok ? desgloseAportes(notas) : [];

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.pantalla}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.contenido}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.titulo}>Promedio ponderado</Text>
          <Text style={styles.subtitulo}>
            Nota final en escala vigesimal (0 a 20)
          </Text>

          <Campo
            etiqueta="Estudiante"
            valor={nombre}
            onCambio={setNombre}
            placeholder="Ej. Luis Mamani"
            teclado="default"
            maxLength={40}
          />

          {CRITERIOS.map((c) => (
            <Campo
              key={c.id}
              etiqueta={c.nombre}
              valor={notas[c.id]}
              onCambio={(texto) => cambiarNota(c.id, texto)}
              placeholder="0 a 20"
              unidad={`${c.peso}%`}
            />
          ))}

          <View style={styles.filaBotones}>
            <Boton titulo="Limpiar" tipo="secundario" onPress={limpiar} />
            <Boton titulo="Calcular" onPress={calcular} />
          </View>

          {resultado && !resultado.ok && (
            <Text style={styles.error}>{resultado.error}</Text>
          )}

          {resultado && resultado.ok && (
            <View
              style={[
                styles.tarjeta,
                { borderColor: aprobado ? COLORES.exito : COLORES.peligro },
              ]}
            >
              <Text style={styles.etiqueta}>Nota final</Text>
              <Text
                style={[
                  styles.nota,
                  { color: aprobado ? COLORES.exito : COLORES.peligro },
                ]}
              >
                {resultado.promedio.toFixed(2)}
              </Text>
              <Text
                style={[
                  styles.estado,
                  { color: aprobado ? COLORES.exito : COLORES.peligro },
                ]}
              >
                {aprobado ? 'Aprobado' : 'Desaprobado'}
              </Text>

              <View style={styles.desglose}>
                {aportes.map((a) => (
                  <View key={a.id} style={styles.desgloseFila}>
                    <Text style={styles.desgloseNombre}>{a.nombre}</Text>
                    <Text style={styles.desgloseValor}>
                      {a.nota.toFixed(1)} × {a.peso}% = {a.aporte.toFixed(2)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {historial.length > 0 && (
            <View style={styles.historial}>
              <View style={styles.historialHeader}>
                <Text style={styles.historialTitulo}>
                  Historial ({historial.length})
                </Text>
                <Boton
                  titulo="Borrar historial"
                  tipo="secundario"
                  onPress={borrarHistorial}
                  pequeno
                />
              </View>

              {historial.map((h, i) => (
                <View key={h.id} style={styles.item}>
                  <Text style={styles.itemNombre}>
                    {historial.length - i}. {h.nombre}
                  </Text>
                  <Text
                    style={[
                      styles.itemNota,
                      { color: h.aprobado ? COLORES.exito : COLORES.peligro },
                    ]}
                  >
                    {h.promedio.toFixed(2)} ·{' '}
                    {h.aprobado ? 'Aprobado' : 'Desaprobado'}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORES.fondo },
  pantalla: { flex: 1 },
  contenido: {
    padding: ESPACIOS.xl,
    paddingTop: ESPACIOS.xxl + ESPACIOS.lg,
    alignItems: 'center',
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    color: COLORES.textoPrincipal,
  },
  subtitulo: {
    fontSize: 14,
    color: COLORES.textoTerciario,
    marginBottom: ESPACIOS.xl,
    textAlign: 'center',
  },
  filaBotones: {
    width: '100%',
    flexDirection: 'row',
    gap: ESPACIOS.md,
  },
  error: {
    width: '100%',
    color: COLORES.peligro,
    marginTop: ESPACIOS.md,
    fontSize: 14,
  },
  tarjeta: {
    width: '100%',
    backgroundColor: COLORES.superficie,
    borderWidth: 2,
    borderRadius: 14,
    padding: ESPACIOS.xl,
    alignItems: 'center',
    marginTop: ESPACIOS.xl,
  },
  etiqueta: { fontSize: 15, color: COLORES.textoSecundario },
  nota: { fontSize: 56, fontWeight: 'bold' },
  estado: { fontSize: 18, fontWeight: 'bold', marginBottom: ESPACIOS.md },
  desglose: {
    width: '100%',
    borderTopWidth: 1,
    borderTopColor: COLORES.secundario,
    paddingTop: ESPACIOS.md,
    gap: ESPACIOS.xs + 2,
  },
  desgloseFila: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  desgloseNombre: { fontSize: 13, color: COLORES.textoSecundario },
  desgloseValor: {
    fontSize: 13,
    color: COLORES.textoTerciario,
    fontWeight: '600',
  },
  historial: {
    width: '100%',
    marginTop: ESPACIOS.xxl,
  },
  historialHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: ESPACIOS.sm,
  },
  historialTitulo: {
    fontSize: 16,
    fontWeight: 'bold',
    color: COLORES.textoPrincipal,
  },
  item: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORES.superficie,
    padding: ESPACIOS.md,
    borderRadius: 8,
    marginBottom: ESPACIOS.sm,
  },
  itemNombre: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORES.textoPrincipal,
    flex: 1,
  },
  itemNota: { fontWeight: 'bold', fontSize: 13 },
});