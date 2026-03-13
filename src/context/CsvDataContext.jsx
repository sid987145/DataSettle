import React, {
  createContext,
  useContext,
  useState,
  useCallback,
} from "react";
import Papa from "papaparse";

const CsvDataContext = createContext(null);

export const CsvDataProvider = ({ children }) => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // ✅ MEMOIZED FUNCTION (THIS FIXES THE LOOP)
  const loadCsvFromUrl = useCallback(async (url) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(url);
      const csvText = await response.text();

      Papa.parse(csvText, {
        header: true,
        skipEmptyLines: true,
        dynamicTyping: true,
        complete: (result) => {
          setRows(result.data);
          setLoading(false);
        },
        error: (err) => {
          setError(err.message);
          setLoading(false);
        },
      });
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }, []); // 👈 EMPTY DEP ARRAY IS KEY

  // ✅ Allow setting rows directly (useful for mock/local data)
  const setRowsDirect = useCallback((data = []) => {
    setRows(Array.isArray(data) ? data : []);
    setLoading(false);
    setError(null);
  }, []);

  return (
    <CsvDataContext.Provider
      value={{ rows, loading, error, loadCsvFromUrl, setRows: setRowsDirect }}
    >
      {children}
    </CsvDataContext.Provider>
  );
};

// Fast-refresh safe because the provider is the only component export
// eslint-disable-next-line react-refresh/only-export-components
export const useCsvData = () => useContext(CsvDataContext);
